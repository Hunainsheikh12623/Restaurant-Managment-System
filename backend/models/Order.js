import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  tableNumber: { 
    type: Number, 
    required: true,
    min: 1
  },
  items: [
    {
      menuItemId: { 
        type: mongoose.Schema.Types.ObjectId, 
        ref: "Menu"
      },
      name: { type: String, required: true },
      price: { type: Number, required: true, min: 0 },
      quantity: { type: Number, required: true, default: 1, min: 1, max: 20 }
    }
  ],
  subtotal: { 
    type: Number, 
    required: true,
    min: 0
  },
  status: {
    type: String,
    enum: ["pending", "preparing", "ready", "served"],
    default: "pending"
  },
  archived: { 
    type: Boolean, 
    default: false 
  }
}, { 
  timestamps: true 
});

// Indexes for faster queries
orderSchema.index({ tableNumber: 1, archived: 1 });
orderSchema.index({ status: 1 });
orderSchema.index({ createdAt: -1 });
orderSchema.index({ archived: 1, status: 1 });

// Virtual for order age
orderSchema.virtual('age').get(function() {
  return Date.now() - this.createdAt.getTime();
});

// Method to check if order is stale (over 2 hours old)
orderSchema.methods.isStale = function() {
  const twoHours = 2 * 60 * 60 * 1000;
  return this.age > twoHours;
};

export default mongoose.model("Order", orderSchema);