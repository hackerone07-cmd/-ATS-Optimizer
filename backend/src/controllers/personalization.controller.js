import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { skillAssessmentModel } from "../models/skillAssessment.model.js";
import { personalizedPlanModel } from "../models/personalizedPlan.model.js";
import { readinessModel } from "../models/readiness.model.js";
import { getAssessmentQuestions, gradeAssessment, generatePersonalizedPlan, calculateReadiness } from "../services/personalization.service.js";

function getUserId(req) {
  const id = req.user?.id || req.user?._id;
  if (!id) throw new ApiError(401, "User not authenticated");
  return id;
}

export const getAssessmentController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);

  let assessment = await skillAssessmentModel.findOne({ user: userId, status: "pending" });
  if (assessment) {
    return res.status(200).json(new ApiResponse(200, { assessmentId: assessment._id, questions: getAssessmentQuestions(), status: "pending" }, "Continue assessment"));
  }

  assessment = await skillAssessmentModel.findOne({ user: userId, status: "completed" });
  if (assessment) {
    return res.status(200).json(new ApiResponse(200, { assessmentId: assessment._id, status: "completed", overallScore: assessment.overallScore, strengths: assessment.strengths, weaknesses: assessment.weaknesses }, "Assessment already completed"));
  }

  assessment = await skillAssessmentModel.create({ user: userId });
  res.status(201).json(new ApiResponse(201, { assessmentId: assessment._id, questions: getAssessmentQuestions(), status: "pending" }, "Assessment started"));
});

export const submitAssessmentController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { assessmentId, answers } = req.body;

  if (!answers || !Array.isArray(answers) || answers.length !== 10) {
    throw new ApiError(400, "All 10 questions must be answered");
  }

  const assessment = await skillAssessmentModel.findOne({ _id: assessmentId, user: userId });
  if (!assessment) throw new ApiError(404, "Assessment not found");
  if (assessment.status === "completed") throw new ApiError(400, "Assessment already completed");

  const questions = getAssessmentQuestions();
  const formattedAnswers = questions.map((q, i) => ({
    question: q.question,
    category: q.category,
    userAnswer: answers[i]?.answer || "",
  }));

  assessment.answers = formattedAnswers;

  const result = await gradeAssessment(answers.map((a, i) => ({
    question: questions[i].question,
    category: questions[i].category,
    userAnswer: a.answer,
  })));

  assessment.answers.forEach((a, i) => {
    a.score = result.scores?.[i] ?? 5;
    a.feedback = result.scores?.[i] >= 6 ? "Good understanding shown." : "Needs more practice.";
  });

  assessment.overallScore = result.overallScore;
  assessment.strengths = result.strengths || [];
  assessment.weaknesses = result.weaknesses || [];
  assessment.status = "completed";
  assessment.completedAt = new Date();
  await assessment.save();

  const planResult = await generatePersonalizedPlan({
    scores: { overallScore: result.overallScore },
    strengths: result.strengths,
    weaknesses: result.weaknesses,
  });

  await personalizedPlanModel.deleteMany({ user: userId });
  const plan = await personalizedPlanModel.create({
    user: userId,
    assessmentRef: assessment._id,
    days: planResult.days || [],
    totalDays: planResult.days?.length || 30,
  });

  res.status(200).json(new ApiResponse(200, {
    assessment: {
      overallScore: assessment.overallScore,
      strengths: assessment.strengths,
      weaknesses: assessment.weaknesses,
    },
    plan: {
      planId: plan._id,
      totalDays: plan.totalDays,
      days: plan.days.slice(0, 7),
    },
  }, "Assessment completed and plan generated"));
});

export const getPlanController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const plan = await personalizedPlanModel.findOne({ user: userId }).sort({ createdAt: -1 });

  if (!plan) throw new ApiError(404, "No plan found. Complete the skill assessment first.");

  const progress = {
    completedDays: plan.days.filter(d => d.completed).length,
    totalDays: plan.totalDays,
    currentDay: plan.currentDay,
    completionRate: Math.round((plan.days.filter(d => d.completed).length / plan.totalDays) * 100),
  };

  res.status(200).json(new ApiResponse(200, { plan, progress }, "Plan fetched"));
});

export const updateDayController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { planId, day } = req.body;

  const plan = await personalizedPlanModel.findOne({ _id: planId, user: userId });
  if (!plan) throw new ApiError(404, "Plan not found");

  const dayEntry = plan.days.find(d => d.day === day);
  if (!dayEntry) throw new ApiError(404, "Day not found");

  dayEntry.completed = !dayEntry.completed;
  if (dayEntry.completed && day >= plan.currentDay) {
    plan.currentDay = Math.min(day + 1, plan.totalDays);
  }

  if (plan.days.every(d => d.completed)) {
    plan.completedAt = new Date();
  }

  await plan.save();
  res.status(200).json(new ApiResponse(200, { plan, currentDay: plan.currentDay }, "Day updated"));
});

export const getReadinessController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { company } = req.params;

  const assessment = await skillAssessmentModel.findOne({ user: userId, status: "completed" }).sort({ createdAt: -1 });
  if (!assessment) throw new ApiError(404, "Complete the skill assessment first");

  const result = calculateReadiness(assessment, company);

  let readiness = await readinessModel.findOne({ user: userId, company });
  if (readiness) {
    readiness.score = result.score;
    readiness.gaps = result.gaps;
    readiness.calculatedAt = new Date();
    await readiness.save();
  } else {
    readiness = await readinessModel.create({ user: userId, company, ...result });
  }

  res.status(200).json(new ApiResponse(200, readiness, "Readiness calculated"));
});

export const getAllReadinessController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);

  const assessment = await skillAssessmentModel.findOne({ user: userId, status: "completed" }).sort({ createdAt: -1 });
  if (!assessment) throw new ApiError(404, "Complete the skill assessment first");

  const companies = ["tcs-nqt", "infosys-infytq", "wipro-wilp", "amazon", "flipkart"];
  const results = [];

  for (const company of companies) {
    let readiness = await readinessModel.findOne({ user: userId, company });
    if (!readiness) {
      const result = calculateReadiness(assessment, company);
      readiness = await readinessModel.create({ user: userId, company, ...result });
    }
    results.push(readiness);
  }

  res.status(200).json(new ApiResponse(200, results, "All readiness scores fetched"));
});

export const hasAssessmentController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const assessment = await skillAssessmentModel.findOne({ user: userId, status: "completed" });
  const plan = await personalizedPlanModel.findOne({ user: userId });

  res.status(200).json(new ApiResponse(200, {
    hasAssessment: !!assessment,
    hasPlan: !!plan,
    assessmentId: assessment?._id || null,
    planId: plan?._id || null,
    overallScore: assessment?.overallScore || null,
  }, "Assessment status fetched"));
});
