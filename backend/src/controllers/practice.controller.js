import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { generatePracticeTest, evaluatePracticeTest } from "../services/practiceAi.service.js";
import userModel from "../models/user.model.js";

const FREE_LIMIT = 3;

function getAuthenticatedUserId(req) {
  const userId = req.user?.id || req.user?._id;
  if (!userId) throw new ApiError(401, "User not authenticated");
  return userId;
}

export const getPracticeUsageController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const user = await userModel.findById(userId).select("plan practiceUsageCount practiceUsageResetDate");

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPaid = user.plan === "pro" || user.plan === "lifetime";
  const limit = isPaid ? Infinity : FREE_LIMIT;
  const used = user.practiceUsageCount || 0;
  const remaining = limit === Infinity ? "Unlimited" : Math.max(0, limit - used);

  res.status(200).json(
    new ApiResponse(200, {
      plan: user.plan,
      used,
      limit,
      remaining,
      isPaid,
    }, "Practice usage fetched successfully")
  );
});

export const generateTestController = asyncHandler(async (req, res) => {
  const userId = getAuthenticatedUserId(req);
  const { category, topic, role, numQuestions } = req.body;

  if (!category || !topic) {
    throw new ApiError(400, "category and topic are required");
  }

  const validCategories = ["company", "system_design", "frontend", "backend", "core"];
  if (!validCategories.includes(category)) {
    throw new ApiError(400, `Invalid category. Must be one of: ${validCategories.join(", ")}`);
  }

  const user = await userModel.findById(userId).select("plan practiceUsageCount practiceUsageResetDate");
  if (!user) {
    throw new ApiError(404, "User not found");
  }

  const isPaid = user.plan === "pro" || user.plan === "lifetime";

  if (!isPaid) {
    const now = new Date();
    const resetDate = user.practiceUsageResetDate;

    if (resetDate && resetDate > now) {
      if ((user.practiceUsageCount || 0) >= FREE_LIMIT) {
        throw new ApiError(403, "You've used all 3 free practice tests this month. Upgrade to Pro for unlimited access.");
      }
    }
  }

  const test = await generatePracticeTest({
    category,
    topic,
    role: role || "General",
    numQuestions: numQuestions || 15,
  });

  const updateFields = {};

  if (!isPaid) {
    const now = new Date();
    const resetDate = user.practiceUsageResetDate;

    if (!resetDate || resetDate <= now) {
      updateFields.practiceUsageCount = 1;
      updateFields.practiceUsageResetDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    } else {
      updateFields.practiceUsageCount = (user.practiceUsageCount || 0) + 1;
    }
  }

  if (Object.keys(updateFields).length > 0) {
    await userModel.findByIdAndUpdate(userId, updateFields);
  }

  res.status(200).json(new ApiResponse(200, test, "Test generated successfully"));
});

export const evaluateTestController = asyncHandler(async (req, res) => {
  const { category, topic, questions, answers } = req.body;

  if (!category || !topic || !questions || !answers) {
    throw new ApiError(400, "category, topic, questions, and answers are required");
  }

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new ApiError(400, "questions must be a non-empty array");
  }

  if (typeof answers !== "object" || answers === null) {
    throw new ApiError(400, "answers must be an object");
  }

  const evaluation = await evaluatePracticeTest({
    category,
    topic,
    questions,
    answers,
  });

  res.status(200).json(new ApiResponse(200, evaluation, "Test evaluated successfully"));
});
