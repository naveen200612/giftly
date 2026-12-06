import { Router } from "express";
import crypto from "crypto";
import Razorpay from "razorpay";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

const router = Router();
const razorpayReady = () => Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET);
const razorpay = () => new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

async function prepareOrder(body, paymentMethod) {
  const { customer, items } = body;
  const required = ["name", "email", "phone", "address", "city", "pincode"];
  if (!customer || required.some(k => !String(customer[k] || "").trim())) {
    const error = new Error("Please complete all delivery details."); error.status = 400; throw error;
  }
  if (!Array.isArray(items) || !items.length) {
    const error = new Error("Your cart is empty."); error.status = 400; throw error;
  }

  let total = 0;
  const normalized = [];
  for (const item of items) {
    const product = await Product.findById(item.productId);
    const quantity = Math.max(1, Math.min(20, Number(item.quantity) || 1));
    if (!product || product.stock < quantity) {
      const error = new Error(`"${product?.name || "A product"}" is unavailable in that quantity.`); error.status = 400; throw error;
    }
    total += product.price * quantity;
    normalized.push({ product: product._id, name: product.name, price: product.price, quantity, image: product.image });
  }
  return { customer, items: normalized, total, paymentMethod };
}

router.post("/cod", async (req, res, next) => {
  try {
    const data = await prepareOrder(req.body, "COD");
    const order = await Order.create(data);
    for (const item of data.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
    res.status(201).json({ message: "Order placed successfully!", orderId: order._id });
  } catch (err) { next(err); }
});

router.post("/razorpay/create", async (req, res, next) => {
  try {
    if (!razorpayReady()) return res.status(503).json({ message: "Online payments are not configured. Add Razorpay test keys to server/.env." });
    const data = await prepareOrder(req.body, "RAZORPAY");
    const rpOrder = await razorpay().orders.create({ amount: Math.round(data.total * 100), currency: "INR", receipt: `giftly_${Date.now()}` });
    const order = await Order.create({ ...data, razorpayOrderId: rpOrder.id });
    res.status(201).json({ key: process.env.RAZORPAY_KEY_ID, razorpayOrderId: rpOrder.id, amount: rpOrder.amount, currency: rpOrder.currency, giftlyOrderId: order._id });
  } catch (err) { next(err); }
});

router.post("/razorpay/verify", async (req, res, next) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, giftlyOrderId } = req.body;
    const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET || "")
      .update(`${razorpay_order_id}|${razorpay_payment_id}`).digest("hex");
    if (!razorpayReady() || expected !== razorpay_signature) return res.status(400).json({ message: "Payment verification failed." });
    const order = await Order.findOne({ _id: giftlyOrderId, razorpayOrderId: razorpay_order_id });
    if (!order) return res.status(404).json({ message: "Order not found." });
    order.paymentStatus = "PAID";
    order.razorpayPaymentId = razorpay_payment_id;
    await order.save();
    for (const item of order.items) await Product.updateOne({ _id: item.product }, { $inc: { stock: -item.quantity } });
    res.json({ message: "Payment verified and order confirmed!", orderId: order._id });
  } catch (err) { next(err); }
});

export default router;
