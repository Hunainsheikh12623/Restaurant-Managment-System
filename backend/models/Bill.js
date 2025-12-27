import mongoose from "mongoose";

const billSchema = new mongoose.Schema({
  orderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Order", 
    required: true 
  },
  tableNumber: { 
    type: Number, 
    required: true 
  },
  items: [
    {
      name: { type: String, required: true },
      price: { type: Number, required: true },
      quantity: { type: Number, required: true }
    }
  ],
  subtotal: { 
    type: Number, 
    required: true 
  },
  tax: { 
    type: Number, 
    required: true 
  },
  serviceCharge: { 
    type: Number, 
    required: true 
  },
  total: { 
    type: Number, 
    required: true 
  },
  paymentStatus: { 
    type: String, 
    enum: ["unpaid", "paid"], 
    default: "unpaid" 
  },
  paymentMethod: {
    type: String,
    enum: ["cash", "card", "easypaisa", "jazzcash", "bank_transfer"],
    default: null
  },
  paidAt: {
    type: Date,
    default: null
  }
}, { timestamps: true });

// Index for faster queries
billSchema.index({ orderId: 1 });
billSchema.index({ paymentStatus: 1 });
billSchema.index({ tableNumber: 1 });

export default mongoose.model("Bill", billSchema);