import mongoose from "mongoose";

const orderSchema = new mongoose.Schema({
  customer: {
    name: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    address: { type: String, required: true },
    city: { type: String, required: true },
    pincode: { type: String, required: true }
  },
  items: [{
    product: { type: mongoose.Schema.Types.ObjectId, ref: "Product", required: true },
    name: String,
    price: Number,
    quantity: Number,
    image: String
  }],
  total: { type: Number, required: true },
  paymentMethod: { type: String, enum: ["COD", "RAZORPAY"], required: true },
  paymentStatus: { type: String, enum: ["PENDING", "PAID"], default: "PENDING" },
  orderStatus: { type: String, enum: ["PLACED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"], default: "PLACED" },
  razorpayOrderId: String,
  razorpayPaymentId: String
}, { timestamps: true });

export default mongoose.model("Order", orderSchema);
