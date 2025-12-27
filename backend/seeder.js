import mongoose from "mongoose";
import dotenv from "dotenv";
import Menu from "./models/Menu.js";
import Category from "./models/CategoryModel.js";

dotenv.config();

const categories = [
  "Breakfast",
  "Fast Food",
  "Main Course",
  "Biryani & Rice",
  "BBQ / Grills",
  "Beverages",
  "Desserts"
];

const menuItems = [
  // Breakfast
  { name: "Pancakes", price: 150, category: "Breakfast" },
  { name: "Omelette", price: 120, category: "Breakfast" },
  { name: "French Toast", price: 140, category: "Breakfast" },
  { name: "Scrambled Eggs", price: 130, category: "Breakfast" },
  { name: "Breakfast Burrito", price: 180, category: "Breakfast" },
  { name: "Sandwich", price: 110, category: "Breakfast" },
  { name: "Bagel with Cream Cheese", price: 120, category: "Breakfast" },
  { name: "Waffles", price: 160, category: "Breakfast" },

  // Fast Food
  { name: "Cheeseburger", price: 250, category: "Fast Food" },
  { name: "French Fries", price: 100, category: "Fast Food" },
  { name: "Chicken Nuggets", price: 200, category: "Fast Food" },
  { name: "Hot Dog", price: 150, category: "Fast Food" },
  { name: "Veggie Burger", price: 220, category: "Fast Food" },
  { name: "Pizza Slice", price: 200, category: "Fast Food" },
  { name: "Mozzarella Sticks", price: 180, category: "Fast Food" },
  { name: "Onion Rings", price: 120, category: "Fast Food" },

  // Main Course
  { name: "Fried Chicken", price: 300, category: "Main Course" },
  { name: "Beef Steak", price: 550, category: "Main Course" },
  { name: "Grilled Fish", price: 400, category: "Main Course" },
  { name: "Chicken Alfredo Pasta", price: 350, category: "Main Course" },
  { name: "Lasagna", price: 320, category: "Main Course" },
  { name: "Vegetable Stir Fry", price: 250, category: "Main Course" },
  { name: "Chicken Curry", price: 300, category: "Main Course" },
  { name: "Beef Curry", price: 350, category: "Main Course" },

  // Biryani & Rice
  { name: "Chicken Biryani", price: 350, category: "Biryani & Rice" },
  { name: "Beef Biryani", price: 400, category: "Biryani & Rice" },
  { name: "Mutton Biryani", price: 450, category: "Biryani & Rice" },
  { name: "Vegetable Biryani", price: 300, category: "Biryani & Rice" },
  { name: "Fried Rice", price: 200, category: "Biryani & Rice" },
  { name: "Egg Fried Rice", price: 220, category: "Biryani & Rice" },
  { name: "Pulao", price: 250, category: "Biryani & Rice" },
  { name: "Chicken Pulao", price: 300, category: "Biryani & Rice" },

  // BBQ / Grills
  { name: "Grilled Chicken", price: 450, category: "BBQ / Grills" },
  { name: "Mutton Kebab", price: 500, category: "BBQ / Grills" },
  { name: "Chicken Kebab", price: 400, category: "BBQ / Grills" },
  { name: "Beef Kebab", price: 550, category: "BBQ / Grills" },
  { name: "Fish Tikka", price: 420, category: "BBQ / Grills" },
  { name: "BBQ Ribs", price: 600, category: "BBQ / Grills" },
  { name: "Lamb Chops", price: 650, category: "BBQ / Grills" },
  { name: "Grilled Vegetables", price: 250, category: "BBQ / Grills" },

  // Beverages
  { name: "Coke", price: 50, category: "Beverages" },
  { name: "Pepsi", price: 50, category: "Beverages" },
  { name: "Orange Juice", price: 80, category: "Beverages" },
  { name: "Lemonade", price: 70, category: "Beverages" },
  { name: "Coffee", price: 90, category: "Beverages" },
  { name: "Tea", price: 60, category: "Beverages" },
  { name: "Milkshake (Chocolate)", price: 120, category: "Beverages" },
  { name: "Smoothie (Strawberry)", price: 150, category: "Beverages" },

  // Desserts
  { name: "Ice Cream", price: 100, category: "Desserts" },
  { name: "Brownie", price: 120, category: "Desserts" },
  { name: "Cheesecake", price: 200, category: "Desserts" },
  { name: "Chocolate Lava Cake", price: 220, category: "Desserts" },
  { name: "Gulab Jamun", price: 80, category: "Desserts" },
  { name: "Rasmalai", price: 90, category: "Desserts" },
  { name: "Fruit Salad", price: 100, category: "Desserts" },
  { name: "Donuts", price: 110, category: "Desserts" }
];

const importData = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB Connected");

    // Clear existing data
    await Category.deleteMany();
    await Menu.deleteMany();

    // Insert categories
    await Category.insertMany(categories.map(name => ({ name })));

    // Insert menu items
    await Menu.insertMany(menuItems);

    console.log("Full Restaurant Menu Imported Successfully ✅");
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

importData();
