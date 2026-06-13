import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { createOrder, verifyPayment } from "../services/razorpay.service.js";
import userModel from "../models/user.model.js";
import subscriptionModel from "../models/subscription.model.js";

const PLANS = {
  pro: { amount: 99, label: "Pro Monthly" },
  lifetime: { amount: 999, label: "Lifetime Access" },
};

function getAuthenticatedUserId(req) {
  const userId = req.user?.id || req.user?._id;
  if (!userId) throw new ApiError(401, "User not authenticated");
  return userId;
}

export const createOrderController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const { plan } = req.body;

  if (!plan || !PLANS[plan]) {
    throw new ApiError(400, "Invalid plan selected");
  }

  const planConfig = PLANS[plan];
  const shortId = String(userId).slice(-8);
  const receipt = `rcpt_${shortId}_${Date.now()}`;

  const order = await createOrder({
    amount: planConfig.amount,
    receipt,
  });

  await subscriptionModel.create({
    user: userId,
    razorpayOrderId: order.id,
    amount: planConfig.amount,
    plan,
    status: "created",
  });

  res.status(201).json(
    new ApiResponse(201, {
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
    }, "Order created successfully")
  );
});

export const verifyOrderController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const { razorpayOrderId, razorpayPaymentId, razorpaySignature, plan } = req.body;

  if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature || !plan) {
    throw new ApiError(400, "Missing payment verification fields");
  }

  const isValid = await verifyPayment({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
  });

  if (!isValid) {
    throw new ApiError(400, "Payment verification failed");
  }

  await subscriptionModel.findOneAndUpdate(
    { razorpayOrderId },
    {
      razorpayPaymentId,
      razorpaySignature,
      status: "paid",
    }
  );

  const updateFields = {
    plan,
    subscriptionStatus: "active",
    usageCount: 0,
  };

  if (plan === "pro") {
    updateFields.usageResetDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  }

  await userModel.findByIdAndUpdate(userId, updateFields);

  const user = await userModel.findById(userId).select("-password");

  res.status(200).json(
    new ApiResponse(200, { user }, "Payment verified and subscription activated")
  );
});

export const getUsageController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const user = await userModel.findById(userId).select("plan usageCount usageResetDate subscriptionStatus");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const limit = user.plan === "free" ? 3 : Infinity;
  const used = user.usageCount || 0;
  const remaining = limit === Infinity ? "Unlimited" : Math.max(0, limit - used);

  res.status(200).json(
    new ApiResponse(200, {
      plan: user.plan,
      subscriptionStatus: user.subscriptionStatus,
      used,
      limit,
      remaining,
      usageResetDate: user.usageResetDate,
    }, "Usage fetched successfully")
  );
});

export const getAllUsageController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const user = await userModel.findById(userId).select(
    "plan subscriptionStatus usageCount usageResetDate mockUsageCount mockUsageResetDate resumeUsageCount resumeUsageResetDate practiceUsageCount practiceUsageResetDate"
  );

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPaid = user.plan === "pro" || user.plan === "lifetime";
  const freeLimit = isPaid ? Infinity : 3;

  const makeUsage = (used, resetDate) => {
    const u = used || 0;
    const limit = freeLimit;
    const remaining = limit === Infinity ? "Unlimited" : Math.max(0, limit - u);
    return { used: u, limit, remaining, resetDate };
  };

  res.status(200).json(
    new ApiResponse(200, {
      plan: user.plan,
      isPaid,
      subscriptionStatus: user.subscriptionStatus,
      resume: makeUsage(user.resumeUsageCount, user.resumeUsageResetDate),
      mock: makeUsage(user.mockUsageCount, user.mockUsageResetDate),
      practice: makeUsage(user.practiceUsageCount, user.practiceUsageResetDate),
    }, "All usage fetched successfully")
  );
});

export const getPlansController = asyncHandler(async (req, res) => {
  res.status(200).json(
    new ApiResponse(200, {
      plans: [
        {
          id: "free",
          name: "Free",
          price: 0,
          analysesPerMonth: 3,
          features: [
            "3 resume analyses/month",
            "Match score & skill gaps",
            "Basic interview questions",
          ],
        },
        {
          id: "pro",
          name: "Pro Monthly",
          price: 99,
          analysesPerMonth: "Unlimited",
          features: [
            "Unlimited resume analyses",
            "Company-specific prep packs",
            "Full interview questions & roadmap",
            "Priority support",
          ],
        },
        {
          id: "lifetime",
          name: "Lifetime Access",
          price: 999,
          analysesPerMonth: "Unlimited",
          features: [
            "Everything in Pro, forever",
            "All future features",
            "Early access to new tools",
            "Founder badge",
          ],
        },
      ],
    }, "Plans fetched successfully")
  );
});

export const cancelSubscriptionController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);

  await userModel.findByIdAndUpdate(userId, {
    plan: "free",
    subscriptionStatus: "cancelled",
  });

  res.status(200).json(
    new ApiResponse(200, {}, "Subscription cancelled successfully")
  );
});
