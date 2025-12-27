import mongoose from "mongoose";

const revenueSchema = new mongoose.Schema({
  date: { 
    type: String, 
    required: true 
  }, // YYYY-MM-DD format
  orderId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Order", 
    required: true 
  },
  billId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Bill",
    required: true
  },
  tableNumber: { 
    type: Number, 
    required: true 
  },
  items: [
    {
      name: String,
      price: Number,
      quantity: Number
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
  paymentMethod: {
    type: String,
    required: true,
    enum: ["cash", "card", "easypaisa", "jazzcash", "bank_transfer"]
  }
}, { timestamps: true });

// Indexes for analytics and reports
revenueSchema.index({ date: 1 });
revenueSchema.index({ tableNumber: 1 });
revenueSchema.index({ createdAt: -1 });

export default mongoose.model("Revenue", revenueSchema);