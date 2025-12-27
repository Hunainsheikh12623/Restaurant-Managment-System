import express from "express";
import Revenue from "../models/Revenue.js";

const router = express.Router();

/**
 * Get all revenue records
 * GET /api/revenue?startDate=2024-01-01&endDate=2024-12-31
 */
router.get("/", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = {};

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = startDate;
      if (endDate) filter.date.$lte = endDate;
    }

    const revenues = await Revenue.find(filter)
      .sort({ createdAt: -1 })
      .populate("orderId");

    res.json(revenues);
  } catch (err) {
    console.error("Error fetching revenue:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get daily revenue summary
 * GET /api/revenue/daily/:date (YYYY-MM-DD)
 */
router.get("/daily/:date", async (req, res) => {
  try {
    const { date } = req.params;

    const revenues = await Revenue.find({ date });

    const summary = {
      date,
      totalOrders: revenues.length,
      totalRevenue: revenues.reduce((sum, r) => sum + r.total, 0),
      subtotal: revenues.reduce((sum, r) => sum + r.subtotal, 0),
      tax: revenues.reduce((sum, r) => sum + r.tax, 0),
      serviceCharge: revenues.reduce((sum, r) => sum + r.serviceCharge, 0),
      paymentMethods: {}
    };

    // Group by payment method
    revenues.forEach(r => {
      if (!summary.paymentMethods[r.paymentMethod]) {
        summary.paymentMethods[r.paymentMethod] = { count: 0, total: 0 };
      }
      summary.paymentMethods[r.paymentMethod].count++;
      summary.paymentMethods[r.paymentMethod].total += r.total;
    });

    res.json(summary);
  } catch (err) {
    console.error("Error fetching daily revenue:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get monthly revenue summary
 * GET /api/revenue/monthly/:year/:month
 */
router.get("/monthly/:year/:month", async (req, res) => {
  try {
    const { year, month } = req.params;
    const monthStr = month.padStart(2, "0");
    const datePattern = `${year}-${monthStr}`;

    const revenues = await Revenue.find({
      date: { $regex: `^${datePattern}` }
    });

    const summary = {
      year,
      month: monthStr,
      totalOrders: revenues.length,
      totalRevenue: revenues.reduce((sum, r) => sum + r.total, 0),
      subtotal: revenues.reduce((sum, r) => sum + r.subtotal, 0),
      tax: revenues.reduce((sum, r) => sum + r.tax, 0),
      serviceCharge: revenues.reduce((sum, r) => sum + r.serviceCharge, 0),
      paymentMethods: {},
      dailyBreakdown: {}
    };

    // Group by payment method
    revenues.forEach(r => {
      if (!summary.paymentMethods[r.paymentMethod]) {
        summary.paymentMethods[r.paymentMethod] = { count: 0, total: 0 };
      }
      summary.paymentMethods[r.paymentMethod].count++;
      summary.paymentMethods[r.paymentMethod].total += r.total;

      // Daily breakdown
      if (!summary.dailyBreakdown[r.date]) {
        summary.dailyBreakdown[r.date] = { orders: 0, revenue: 0 };
      }
      summary.dailyBreakdown[r.date].orders++;
      summary.dailyBreakdown[r.date].revenue += r.total;
    });

    res.json(summary);
  } catch (err) {
    console.error("Error fetching monthly revenue:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get best-selling items
 * GET /api/revenue/best-sellers?limit=10
 */
router.get("/best-sellers", async (req, res) => {
  try {
    const { limit = 10, startDate, endDate } = req.query;
    const filter = {};

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = startDate;
      if (endDate) filter.date.$lte = endDate;
    }

    const revenues = await Revenue.find(filter);

    // Aggregate items
    const itemMap = {};
    revenues.forEach(revenue => {
      revenue.items.forEach(item => {
        if (!itemMap[item.name]) {
          itemMap[item.name] = {
            name: item.name,
            totalQuantity: 0,
            totalRevenue: 0,
            avgPrice: 0
          };
        }
        itemMap[item.name].totalQuantity += item.quantity;
        itemMap[item.name].totalRevenue += item.price * item.quantity;
      });
    });

    // Calculate average price and sort
    const bestSellers = Object.values(itemMap)
      .map(item => ({
        ...item,
        avgPrice: item.totalRevenue / item.totalQuantity
      }))
      .sort((a, b) => b.totalQuantity - a.totalQuantity)
      .slice(0, parseInt(limit));

    res.json(bestSellers);
  } catch (err) {
    console.error("Error fetching best sellers:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Get table performance
 * GET /api/revenue/table-performance
 */
router.get("/table-performance", async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    const filter = {};

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = startDate;
      if (endDate) filter.date.$lte = endDate;
    }

    const revenues = await Revenue.find(filter);

    // Aggregate by table
    const tableMap = {};
    revenues.forEach(revenue => {
      if (!tableMap[revenue.tableNumber]) {
        tableMap[revenue.tableNumber] = {
          tableNumber: revenue.tableNumber,
          totalOrders: 0,
          totalRevenue: 0,
          avgOrderValue: 0
        };
      }
      tableMap[revenue.tableNumber].totalOrders++;
      tableMap[revenue.tableNumber].totalRevenue += revenue.total;
    });

    // Calculate averages and sort
    const tablePerformance = Object.values(tableMap)
      .map(table => ({
        ...table,
        avgOrderValue: table.totalRevenue / table.totalOrders
      }))
      .sort((a, b) => b.totalRevenue - a.totalRevenue);

    res.json(tablePerformance);
  } catch (err) {
    console.error("Error fetching table performance:", err);
    res.status(500).json({ message: err.message });
  }
});

/**
 * Delete all revenue records (for testing/development only)
 * WARNING: Use with extreme caution in production
 */
router.delete("/", async (req, res) => {
  try {
    await Revenue.deleteMany({});
    res.json({ message: "All revenue records deleted successfully" });
  } catch (err) {
    console.error("Error deleting revenue:", err);
    res.status(500).json({ message: err.message });
  }
});

export default router;