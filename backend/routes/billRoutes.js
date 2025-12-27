import express from "express";
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Bill from "../models/Bill.js";
import Table from "../models/Table.js";
import Revenue from "../models/Revenue.js";

const router = express.Router();

// Tax and service charge rates (configurable)
const TAX_RATE = parseFloat(process.env.TAX_RATE || "0.05"); // 5%
const SERVICE_CHARGE_RATE = parseFloat(process.env.SERVICE_CHARGE_RATE || "0.10"); // 10%

/**
 * Generate bill for an order
 */
router.post("/generate/:orderId", async (req, res) => {
  try {
    const { orderId } = req.params;
    const { taxPercent = TAX_RATE * 100, servicePercent = SERVICE_CHARGE_RATE * 100 } = req.body;

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: "Order not found" });
    }

    if (order.status !== "served") {
      return res.status(400).json({ 
        message: "Bill can only be generated for served orders",
        currentStatus: order.status
      });
    }

    const existingBill = await Bill.findOne({ orderId: order._id });
    if (existingBill) {
      return res.status(200).json({ 
        message: "Bill already exists for this order",
        bill: existingBill
      });
    }

    const subtotal = order.subtotal;
    const tax = Number((subtotal * taxPercent / 100).toFixed(2));
    const serviceCharge = Number((subtotal * servicePercent / 100).toFixed(2));
    const total = Number((subtotal + tax + serviceCharge).toFixed(2));

    const bill = await Bill.create({
      orderId: order._id,
      tableNumber: order.tableNumber,
      items: order.items,
      subtotal,
      tax,
      serviceCharge,
      total,
      paymentStatus: "unpaid"
    });

    // Emit socket event
    const io = req.app.get("io");
    if (io) {
      io.emit("bill-generated", bill);
      console.log("📡 Emitted: bill-generated", bill._id);
    }

    res.status(201).json(bill);
  } catch (err) {
    console.error("Error generating bill:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Generate bill by table number - NEW ENDPOINT
 */
router.post("/generate/table/:tableNumber", async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const { taxPercent = TAX_RATE * 100, servicePercent = SERVICE_CHARGE_RATE * 100 } = req.body;

    // Find all served orders for this table that aren't archived
    const orders = await Order.find({ 
      tableNumber: Number(tableNumber),
      status: "served",
      archived: false
    });

    if (orders.length === 0) {
      return res.status(404).json({ 
        message: "No served orders found for this table" 
      });
    }

    // Check if bills already exist
    const billsExist = await Bill.find({ 
      orderId: { $in: orders.map(o => o._id) }
    });

    if (billsExist.length > 0) {
      return res.status(200).json({ 
        message: "Bills already exist for these orders",
        bills: billsExist
      });
    }

    // Calculate totals for all orders
    const subtotal = orders.reduce((sum, order) => sum + order.subtotal, 0);
    const tax = Number((subtotal * taxPercent / 100).toFixed(2));
    const serviceCharge = Number((subtotal * servicePercent / 100).toFixed(2));
    const total = Number((subtotal + tax + serviceCharge).toFixed(2));

    // Combine all items
    const allItems = orders.flatMap(order => order.items);

    // Create a single bill for all orders
    const bill = await Bill.create({
      orderId: orders[0]._id, // Primary order ID
      tableNumber: Number(tableNumber),
      items: allItems,
      subtotal,
      tax,
      serviceCharge,
      total,
      paymentStatus: "unpaid"
    });

    // Emit socket event
    const io = req.app.get("io");
    if (io) {
      io.emit("bill-generated", bill);
      console.log("📡 Emitted: bill-generated", bill._id);
    }

    res.status(201).json({
      bill,
      ordersIncluded: orders.length
    });
  } catch (err) {
    console.error("Error generating bill by table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get bills by table number - NEW ENDPOINT
 */
router.get("/table/:tableNumber", async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const bills = await Bill.find({ 
      tableNumber: Number(tableNumber) 
    })
      .populate("orderId")
      .sort({ createdAt: -1 });
    
    res.json(bills);
  } catch (err) {
    console.error("Error fetching bills by table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Process payment - FIXED
 */
router.post("/pay/:billId", async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const { billId } = req.params;
    const { paymentMethod = "cash" } = req.body;

    const validMethods = ["cash", "card", "easypaisa", "jazzcash", "bank_transfer"];
    if (!validMethods.includes(paymentMethod)) {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ 
        message: "Invalid payment method",
        validMethods 
      });
    }

    const bill = await Bill.findById(billId).session(session);
    if (!bill) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Bill not found" });
    }

    if (bill.paymentStatus === "paid") {
      await session.abortTransaction();
      session.endSession();
      return res.status(400).json({ 
        message: "Bill already paid",
        paidAt: bill.paidAt 
      });
    }

    // Update bill
    bill.paymentStatus = "paid";
    bill.paymentMethod = paymentMethod;
    bill.paidAt = new Date();
    await bill.save({ session });

    // Get and archive the order
    const order = await Order.findById(bill.orderId).session(session);
    if (!order) {
      await session.abortTransaction();
      session.endSession();
      return res.status(404).json({ message: "Linked order not found" });
    }

    // Archive ALL orders for this table
    await Order.updateMany(
      { 
        tableNumber: order.tableNumber,
        archived: false 
      },
      { archived: true },
      { session }
    );

    // Create revenue record
    const today = new Date().toISOString().slice(0, 10);
    await Revenue.create([{
      date: today,
      orderId: order._id,
      billId: bill._id,
      tableNumber: order.tableNumber,
      items: bill.items,
      subtotal: bill.subtotal,
      tax: bill.tax,
      serviceCharge: bill.serviceCharge,
      total: bill.total,
      paymentMethod: paymentMethod
    }], { session });

    // Free the table - only if no new orders exist
    const newOrders = await Order.find({
      tableNumber: order.tableNumber,
      archived: false,
      createdAt: { $gt: order.createdAt }
    }).session(session);

    if (newOrders.length === 0) {
      await Table.findOneAndUpdate(
        { tableNumber: order.tableNumber },
        { isOccupied: false, currentOrderId: null },
        { session }
      );
    }

    await session.commitTransaction();
    session.endSession();

    // Emit socket event
    const io = req.app.get("io");
    if (io) {
      io.emit("payment-success", { 
        billId: bill._id, 
        orderId: order._id, 
        tableNumber: order.tableNumber 
      });
      console.log("📡 Emitted: payment-success", order.tableNumber);
    }

    res.json({ 
      message: "Payment processed successfully",
      bill,
      tableFreed: newOrders.length === 0,
      tableNumber: order.tableNumber
    });

  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error processing payment:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get all bills with filters
 */
router.get("/", async (req, res) => {
  try {
    const { status, tableNumber, limit = 50, skip = 0 } = req.query;
    const filter = {};

    if (status) filter.paymentStatus = status;
    if (tableNumber) filter.tableNumber = Number(tableNumber);

    const bills = await Bill.find(filter)
      .populate("orderId")
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip(parseInt(skip));

    const total = await Bill.countDocuments(filter);

    res.json({
      bills,
      total,
      hasMore: (parseInt(skip) + bills.length) < total
    });
  } catch (err) {
    console.error("Error fetching bills:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get single bill by ID
 */
router.get("/:id", async (req, res) => {
  try {
    const bill = await Bill.findById(req.params.id).populate("orderId");
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }
    res.json(bill);
  } catch (err) {
    console.error("Error fetching bill:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Delete all bills (PROTECTED - testing only)
 */
router.delete("/", async (req, res) => {
  if (process.env.NODE_ENV === 'production') {
    return res.status(403).json({ 
      message: "This endpoint is disabled in production" 
    });
  }

  try {
    await Bill.deleteMany({});
    res.json({ message: "All bills deleted successfully" });
  } catch (err) {
    console.error("Error deleting bills:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;