import mongoose from "mongoose";

const tableSchema = new mongoose.Schema({
  tableNumber: { 
    type: Number, 
    required: true, 
    unique: true 
  },
  isOccupied: { 
    type: Boolean, 
    default: false 
  },
  currentOrderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Order", 
    default: null 
  }
}, { timestamps: true });

// Index for quick table status lookup

tableSchema.index({ tableNumber: 1 });
tableSchema.index({ isOccupied: 1 });

export default mongoose.model("Table", tableSchema);