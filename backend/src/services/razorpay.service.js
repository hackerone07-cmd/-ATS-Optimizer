import Razorpay from "razorpay";
import { ApiError } from "../utils/ApiError.js";

function getRazorpayInstance() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    throw new ApiError(500, "Razorpay not configured");
  }

  return new Razorpay({ key_id: keyId, key_secret: keySecret });
}

export async function createOrder({ amount, currency = "INR", receipt }) {
  const razorpay = getRazorpayInstance();

  try {
    const order = await razorpay.orders.create({
      amount: amount * 100,
      currency,
      receipt: receipt.slice(0, 40),
    });

    return order;
  } catch (error) {
    const razorpayError = error?.error || error;
    throw new ApiError(
      razorpayError?.statusCode || 400,
      razorpayError?.message || error?.message || "Razorpay order creation failed"
    );
  }
}

export async function verifyPayment({ orderId, paymentId, signature }) {
  const crypto = await import("crypto");
  const keySecret = process.env.RAZORPAY_KEY_SECRET;
  const expectedSig = crypto
    .createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return expectedSig === signature;
}
