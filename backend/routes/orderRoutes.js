import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Table from "../models/Table.js";
import Menu from "../models/Menu.js";

const router = express.Router();

/**
 * Create new order with price validation
 */
router.post("/", async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { tableNumber, items } = req.body;

    // Validation
    if (!tableNumber || !items || !Array.isArray(items) || items.length === 0) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ message: "tableNumber and items are required" });
    }

    // Check if table exists
    const table = await Table.findOne({ tableNumber }).session(session);
    if (!table) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Table not found" });
    }

    // Check if table already has an active order
    if (table.isOccupied && table.currentOrderId) {
      const activeOrder = await Order.findById(table.currentOrderId).session(session);
      if (activeOrder && !activeOrder.archived) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ 
          message: "Table already has an active order",
          existingOrderId: activeOrder._id
        });
      }
    }

    // Validate items against menu and get correct prices
    const validatedItems = [];
    let subtotal = 0;

    for (const item of items) {
      const menuItem = await Menu.findById(item._id || item.menuItemId).session(session);
      
      if (!menuItem) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ 
          message: `Menu item not found: ${item.name}` 
        });
      }

      // Use ACTUAL menu price, not customer-provided price
      const quantity = parseInt(item.quantity) || 1;
      
      if (quantity < 1 || quantity > 20) {
        await session.abortTransaction();
        session.endSession();
        return res.status(400).json({ 
          message: `Invalid quantity for ${menuItem.name}. Must be between 1 and 20.` 
        });
      }

      validatedItems.push({
        menuItemId: menuItem._id,
        name: menuItem.name,
        price: menuItem.price, // Use actual menu price
        quantity: quantity
      });

      subtotal += menuItem.price * quantity;
    }

    // Create order with validated data
    const order = await Order.create([{ 
      tableNumber, 
      items: validatedItems,
      subtotal: Number(subtotal.toFixed(2)),
      status: "pending",
      archived: false
    }], { session });

    // Update table status
    await Table.findOneAndUpdate(
      { tableNumber },
      { 
        isOccupied: true, 
        currentOrderId: order[0]._id 
      },
      { session }
    );

    await session.commitTransaction();
    session.endSession();

    // Emit socket event for new order
    const io = req.app.get("io");
    if (io) {
      io.emit("new-order", order[0]);
      console.log("📡 Emitted: new-order", order[0]._id);
    }

    res.status(201).json(order[0]);
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error creating order:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get all active (non-archived) orders
 */
router.get("/", async (req, res) => {
  try {
    const orders = await Order.find({ archived: false })
      .sort({ createdAt: -1 })
      .limit(100); // Add pagination limit
    res.json(orders);
  } catch (err) {
    console.error("Error fetching orders:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get orders by table number - NEW ENDPOINT
 */
router.get("/table/:tableNumber", async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const orders = await Order.find({ 
      tableNumber: Number(tableNumber),
      archived: false 
    }).sort({ createdAt: -1 });
    
    res.json(orders);
  } catch (err) {
    console.error("Error fetching orders by table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get single order by ID
 */
router.get("/:id", async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }
    res.json(order);
  } catch (err) {
    console.error("Error fetching order:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Update order status
 */
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body;

    // Validation
    if (!["pending", "preparing", "ready", "served"].includes(status)) {
      return res.status(400).json({ message: "Invalid status value" });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Emit socket event for order update
    const io = req.app.get("io");
    if (io) {
      io.emit("order-updated", order);
      // Also emit to specific order room
      io.to(`order-${order._id}`).emit("order-status-changed", { 
        orderId: order._id, 
        order 
      });
      console.log("📡 Emitted: order-updated", order._id);
    }

    res.json(order);
  } catch (err) {
    console.error("Error updating order status:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Archive an order - NEW ENDPOINT
 */
router.patch("/:id/archive", async (req, res) => {
  try {
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { archived: true },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ 
      message: "Order archived successfully",
      order 
    });
  } catch (err) {
    console.error("Error archiving order:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get archived orders
 */
router.get("/archived/all", async (req, res) => {
  try {
    const { limit = 50, skip = 0 } = req.query;
    
    const orders = await Order.find({ archived: true })
      .sort({ updatedAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));
    
    const total = await Order.countDocuments({ archived: true });
    
    res.json({
      orders,
      total,
      hasMore: (parseInt(skip) + orders.length) < total
    });
  } catch (err) {
    console.error("Error fetching archived orders:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Delete all orders (PROTECTED - testing only)
 */
router.delete("/", async (req, res) => {
  // Add protection
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ 
      message: "This endpoint is disabled in production" 
    });
  }

  try {
    await Order.deleteMany({});
    res.json({ message: "All orders deleted successfully" });
  } catch (err) {
    console.error("Error deleting orders:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;