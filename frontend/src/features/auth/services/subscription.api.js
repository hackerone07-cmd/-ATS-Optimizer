import api from "./api";

export async function getPlans() {
  const response = await api.get("/api/subscription/plans");
  return response.data;
}

export async function createOrder({ plan }) {
  const response = await api.post("/api/subscription/create-order", { plan });
  return response.data;
}

export async function verifyPayment({ razorpayOrderId, razorpayPaymentId, razorpaySignature, plan }) {
  const response = await api.post("/api/subscription/verify", {
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
    plan,
  });
  return response.data;
}

export async function getUsage() {
  const response = await api.get("/api/subscription/usage");
  return response.data;
}

export async function getAllUsage() {
  const response = await api.get("/api/subscription/all-usage");
  return response.data;
}

export async function cancelSubscription() {
  const response = await api.post("/api/subscription/cancel");
  return response.data;
}
