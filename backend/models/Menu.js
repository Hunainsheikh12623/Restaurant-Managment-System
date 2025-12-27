import mongoose from "mongoose";

const menuSchema = new mongoose.Schema({
  name: { type: String, required: true },
  price: { type: Number, required: true },
  category: { type: String, required: true },
  image: { type: String } // optional
}, { timestamps: true });

export default mongoose.model("Menu", menuSchema);

