import userModel from "../models/user.model.js";
import { ApiError } from "../utils/ApiError.js";

const FREE_MOCK_LIMIT = 3;
const FREE_RESUME_LIMIT = 3;
const FREE_RESET_DAYS = 30;

export async function checkMockUsageLimit(req, res, next) {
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

    // Auto-reset mock usage after 30 days
    if (user.mockUsageResetDate && new Date() > new Date(user.mockUsageResetDate)) {
      await userModel.findByIdAndUpdate(userId, {
        mockUsageCount: 0,
        mockUsageResetDate: new Date(Date.now() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000),
      });
      user.mockUsageCount = 0;
    }

    if (!user.mockUsageResetDate) {
      const resetDate = new Date(Date.now() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000);
      await userModel.findByIdAndUpdate(userId, { mockUsageResetDate: resetDate });
      user.mockUsageResetDate = resetDate;
    }

    if ((user.mockUsageCount || 0) >= FREE_MOCK_LIMIT) {
      const resetDate = new Date(user.mockUsageResetDate).toLocaleDateString();
      throw new ApiError(
        429,
        `You've used all ${FREE_MOCK_LIMIT} free mock interviews. Upgrade to Pro for unlimited access. Resets ${resetDate}.`
      );
    }

    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(500, "Mock usage check failed"));
  }
}

export async function checkResumeUsageLimit(req, res, next) {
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

    // Auto-reset resume usage after 30 days
    if (user.resumeUsageResetDate && new Date() > new Date(user.resumeUsageResetDate)) {
      await userModel.findByIdAndUpdate(userId, {
        resumeUsageCount: 0,
        resumeUsageResetDate: new Date(Date.now() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000),
      });
      user.resumeUsageCount = 0;
    }

    if (!user.resumeUsageResetDate) {
      const resetDate = new Date(Date.now() + FREE_RESET_DAYS * 24 * 60 * 60 * 1000);
      await userModel.findByIdAndUpdate(userId, { resumeUsageResetDate: resetDate });
      user.resumeUsageResetDate = resetDate;
    }

    if ((user.resumeUsageCount || 0) >= FREE_RESUME_LIMIT) {
      const resetDate = new Date(user.resumeUsageResetDate).toLocaleDateString();
      throw new ApiError(
        429,
        `You've used all ${FREE_RESUME_LIMIT} free resume analyses. Upgrade to Pro for unlimited access. Resets ${resetDate}.`
      );
    }

    next();
  } catch (error) {
    next(error instanceof ApiError ? error : new ApiError(500, "Resume usage check failed"));
  }
}
