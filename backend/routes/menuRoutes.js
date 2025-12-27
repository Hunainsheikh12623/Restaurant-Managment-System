import express from "express";
import Menu from "../models/Menu.js";

const router = express.Router();

// @desc    Get all menu items
// @route   GET /api/menu
router.get("/", async (req, res) => {
  try {
    const menuItems = await Menu.find();
    res.json(menuItems);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// @desc    Add a new menu item
// @route   POST /api/menu
router.post("/", async (req, res) => {
  const { name, price, category, image } = req.body;
  try {
    const menuItem = new Menu({ name, price, category, image });
    const savedItem = await menuItem.save();
    res.status(201).json(savedItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Update a menu item
// @route   PUT /api/menu/:id
router.put("/:id", async (req, res) => {
  try {
    const updatedItem = await Menu.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updatedItem);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// @desc    Delete a menu item
// @route   DELETE /api/menu/:id
router.delete("/:id", async (req, res) => {
  try {
    await Menu.findByIdAndDelete(req.params.id);
    res.json({ message: "Menu item deleted" });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
