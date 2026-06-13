import userModel from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

const FREE_TIER_LIMIT = 3;
const FREE_TIER_RESET_DAYS = 30;

export async function checkUsageLimit(req, res, next) {
  try {
    const userId = req.user?.id || req.user?._id;
    if (!userId) {
      throw new ApiError(401, "User not authenticated");
    }

    const user = await userModel.findById(userId);

    if (!user) {
      throw new ApiError(404, "User not found");
    }

    if (user.plan === "pro" || user.plan === "lifetime") {
      if (user.subscriptionStatus !== "active") {
        throw new ApiError(403, "Your subscription is not active. Please renew.");
      }
      return next();
    }

    // Auto-reset free tier usage after 30 days
    if (user.usageResetDate && new Date() > new Date(user.usageResetDate)) {
      await userModel.findByIdAndUpdate(userId, {
        usageCount: 0,
        usageResetDate: new Date(Date.now() + FREE_TIER_RESET_DAYS * 24 * 60 * 60 * 1000),
      });
      user.usageCount = 0;
      user.usageResetDate = new Date(Date.now() + FREE_TIER_RESET_DAYS * 24 * 60 * 60 * 1000);
    }

    // Set initial reset date if not set
    if (!user.usageResetDate) {
      const resetDate = new Date(Date.now() + FREE_TIER_RESET_DAYS * 24 * 60 * 60 * 1000);
      await userModel.findByIdAndUpdate(userId, { usageResetDate: resetDate });
      user.usageResetDate = resetDate;
    }

    if (user.usageCount >= FREE_TIER_LIMIT) {
      const resetDate = new Date(user.usageResetDate).toLocaleDateString();

      throw new ApiError(
        429,
        `You've used all ${FREE_TIER_LIMIT} free analyses this month. Upgrade to Pro for unlimited access. Resets ${resetDate}.`
      );
    }

    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(500, "Usage check failed"));
  }
}
