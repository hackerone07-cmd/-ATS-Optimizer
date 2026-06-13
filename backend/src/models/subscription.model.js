import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  razorpayOrderId: { type: String, required: true },
  razorpayPaymentId: { type: String },
  razorpaySignature: { type: String },
  amount: { type: Number, required: true },
  currency: { type: String, default: "INR" },
  status: {
    type: String,
    enum: ["created", "paid", "failed", "refunded"],
    default: "created",
  },
  plan: { type: String, enum: ["pro", "lifetime"], default: "pro" },
}, { timestamps: true });

const subscriptionModel = mongoose.model("Subscription", paymentSchema);
export default subscriptionModel;
