import express from "express";
import Table from "../models/Table.js";
import Order from "../models/Order.js";

const router = express.Router();

/**
 * Get all tables with their current status
 * GET /api/tables
 */
router.get("/", async (req, res) => {
  try {
    const tables = await Table.find()
      .populate("currentOrderId")
      .sort({ tableNumber: 1 });
    res.json(tables);
  } catch (err) {
    console.error("Error fetching tables:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get single table details
 * GET /api/tables/:tableNumber
 */
router.get("/:tableNumber", async (req, res) => {
  try {
    const { tableNumber } = req.params;
    const table = await Table.findOne({ tableNumber: Number(tableNumber) })
      .populate("currentOrderId");
    
    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }
    
    res.json(table);
  } catch (err) {
    console.error("Error fetching table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Create a single table
 * POST /api/tables
 */
router.post("/", async (req, res) => {
  try {
    const { number, capacity } = req.body;

    if (!number || !capacity) {
      return res.status(400).json({ message: "Table number and capacity are required" });
    }

    const existingTable = await Table.findOne({ tableNumber: number });
    if (existingTable) {
      return res.status(400).json({ message: "Table number already exists" });
    }

    const table = new Table({
      tableNumber: number,
      capacity: capacity,
      isOccupied: false
    });

    const savedTable = await table.save();
    res.status(201).json(savedTable);
  } catch (err) {
    console.error("Error creating table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Create bulk tables
 * POST /api/tables/bulk
 * Body: { count: Number }
 */
router.post("/bulk", async (req, res) => {
  try {
    const { count } = req.body;

    if (!count || count <= 0) {
      return res.status(400).json({ message: "Valid count required (greater than 0)" });
    }

    const docs = [];
    for (let i = 1; i <= count; i++) {
      docs.push({ tableNumber: i });
    }

    // Use insertMany with ordered:false to skip duplicate errors
    const result = await Table.insertMany(docs, { ordered: false })
      .catch(err => {
        // Filter out duplicate key errors
        if (err.code === 11000) {
          return { insertedCount: err.result?.nInserted || 0 };
        }
        throw err;
      });

    res.json({ 
      message: "Tables created successfully",
      count: result.length || result.insertedCount || 0
    });
  } catch (err) {
    console.error("Error creating tables:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Manually free a table
 * PATCH /api/tables/:tableNumber/free
 */
router.patch("/:tableNumber/free", async (req, res) => {
  try {
    const { tableNumber } = req.params;

    const table = await Table.findOneAndUpdate(
      { tableNumber: Number(tableNumber) },
      { isOccupied: false, currentOrderId: null },
      { new: true }
    );

    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }

    res.json({ 
      message: "Table freed successfully",
      table 
    });
  } catch (err) {
    console.error("Error freeing table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Update table status
 * PATCH /api/tables/:id/status
 */
router.patch("/:id/status", async (req, res) => {
  try {
    const { id } = req.params;
    const { isOccupied } = req.body;

    const table = await Table.findByIdAndUpdate(
      id,
      { isOccupied },
      { new: true }
    );

    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }

    res.json(table);
  } catch (err) {
    console.error("Error updating table status:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Delete a single table
 * DELETE /api/tables/:id
 */
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const table = await Table.findByIdAndDelete(id);

    if (!table) {
      return res.status(404).json({ message: "Table not found" });
    }

    res.json({ message: "Table deleted successfully" });
  } catch (err) {
    console.error("Error deleting table:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Delete all tables (for testing/development only)
 * WARNING: Use with caution in production
 */
router.delete("/", async (req, res) => {
  try {
    await Table.deleteMany({});
    res.json({ message: "All tables deleted successfully" });
  } catch (err) {
    console.error("Error deleting tables:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;