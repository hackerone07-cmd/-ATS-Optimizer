import { asyncHandler } from "../utils/AsyncHandler.js";
import { ApiError } from "../utils/ApiError.js";
import { ApiResponse } from "../utils/ApiResponse.js";
import { mockInterviewModel } from "../models/mockInterview.model.js";
import { generateMockQuestions, generateResumeQuestions, evaluateAnswer, generateSummary, generateInsights, COMPANY_PACKS } from "../services/mockAi.service.js";
import userModel from "../models/user.model.js";

function getUserId(req) {
  const id = req.user?.id || req.user?._id;
  if (!id) throw new ApiError(401, "User not authenticated");
  return id;
}

export const startInterviewController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { company = "general", role = "General" } = req.body;

  if (!COMPANY_PACKS[company]) {
    throw new ApiError(400, "Invalid company pack");
  }

  const questions = await generateMockQuestions({ company, role });

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new ApiError(500, "Failed to generate interview questions");
  }

  const session = await mockInterviewModel.create({
    user: userId,
    company,
    role,
    mode: "company",
    questions: questions.map(q => ({
      question: q.question,
      type: q.type,
    })),
    status: "in_progress",
  });

  await userModel.findByIdAndUpdate(userId, { $inc: { mockUsageCount: 1 } });

  res.status(201).json(
    new ApiResponse(201, {
      sessionId: session._id,
      company: COMPANY_PACKS[company].name,
      totalQuestions: session.questions.length,
      currentQuestion: session.questions[0],
      currentIndex: 0,
    }, "Interview started")
  );
});

export const startResumeInterviewController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { role } = req.body;
  const resumeFile = req.file;

  if (!resumeFile) {
    throw new ApiError(400, "Please upload your resume (PDF)");
  }

  const { PDFParse } = await import("pdf-parse");
  const pdfData = new Uint8Array(resumeFile.buffer);
  const originalWarn = console.warn;
  console.warn = () => {};
  const pdfParser = new PDFParse({ data: pdfData });
  const pdfResult = await pdfParser.getText();
  console.warn = originalWarn;
  const resumeText = pdfResult.text;

  if (!resumeText || resumeText.trim().length < 50) {
    throw new ApiError(400, "Could not extract enough text from resume. Please upload a text-based PDF.");
  }

  const questions = await generateResumeQuestions({ resumeText, role: role || "Software Developer" });

  if (!Array.isArray(questions) || questions.length === 0) {
    throw new ApiError(500, "Failed to generate questions from resume");
  }

  const session = await mockInterviewModel.create({
    user: userId,
    company: "resume",
    role: role || "Software Developer",
    mode: "resume",
    resumeText: resumeText.substring(0, 2000),
    questions: questions.map(q => ({
      question: q.question,
      type: q.type,
    })),
    status: "in_progress",
  });

  await userModel.findByIdAndUpdate(userId, { $inc: { resumeUsageCount: 1 } });

  res.status(201).json(
    new ApiResponse(201, {
      sessionId: session._id,
      totalQuestions: session.questions.length,
      currentQuestion: session.questions[0],
      currentIndex: 0,
    }, "Resume-based interview started")
  );
});

export const getQuestionController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { sessionId } = req.params;

  const session = await mockInterviewModel.findOne({ _id: sessionId, user: userId });
  if (!session) throw new ApiError(404, "Interview session not found");

  const index = session.currentQuestionIndex;
  if (index >= session.questions.length) {
    throw new ApiError(400, "Interview already completed");
  }

  res.status(200).json(
    new ApiResponse(200, {
      sessionId: session._id,
      currentIndex: index,
      totalQuestions: session.questions.length,
      question: session.questions[index],
      company: session.mode === "resume" ? "Resume-Based" : (COMPANY_PACKS[session.company]?.name || session.company),
      mode: session.mode,
      status: session.status,
    }, "Current question fetched")
  );
});

export const submitAnswerController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { sessionId } = req.params;
  const { answer, code } = req.body;

  if (!answer?.trim() && !code?.trim()) {
    throw new ApiError(400, "Please provide an answer or code");
  }

  const session = await mockInterviewModel.findOne({ _id: sessionId, user: userId });
  if (!session) throw new ApiError(404, "Interview session not found");
  if (session.status === "completed") throw new ApiError(400, "Interview already completed");

  const index = session.currentQuestionIndex;
  const currentQ = session.questions[index];
  if (!currentQ) throw new ApiError(400, "No question at current index");

  currentQ.userAnswer = answer || "";
  currentQ.code = code || "";

  const evaluation = await evaluateAnswer({
    question: currentQ.question,
    type: currentQ.type,
    userAnswer: answer || "",
    code: code || "",
  });

  currentQ.score = evaluation.score;
  currentQ.feedback = evaluation.feedback;
  currentQ.modelAnswer = evaluation.modelAnswer;

  session.currentQuestionIndex = index + 1;

  let insights = null;

  if (session.currentQuestionIndex >= session.questions.length) {
    const summary = await generateSummary(session);
    insights = await generateInsights(session);
    session.overallScore = summary.overallScore;
    session.summary = summary.summary;
    session.insights = insights;
    session.strengths = insights.strengths;
    session.improvements = insights.improvements;
    session.status = "completed";
    session.completedAt = new Date();
  }

  await session.save();

  const isLast = session.currentQuestionIndex >= session.questions.length;

  res.status(200).json(
    new ApiResponse(200, {
      sessionId: session._id,
      score: evaluation.score,
      feedback: evaluation.feedback,
      modelAnswer: evaluation.modelAnswer,
      isComplete: isLast,
      currentIndex: session.currentQuestionIndex,
      totalQuestions: session.questions.length,
      overallScore: session.overallScore,
      summary: session.summary,
      insights: insights || session.insights,
      strengths: insights?.strengths || session.strengths,
      improvements: insights?.improvements || session.improvements,
    }, isLast ? "Interview completed" : "Answer evaluated")
  );
});

export const progressController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);

  const sessions = await mockInterviewModel
    .find({ user: userId, status: "completed" })
    .select("company role mode overallScore summary strengths improvements completedAt questions.score")
    .sort({ completedAt: -1 });

  const totalSessions = sessions.length;
  const avgScore = totalSessions > 0
    ? Math.round(sessions.reduce((sum, s) => sum + (s.overallScore || 0), 0) / totalSessions * 10) / 10
    : 0;

  const highestScore = totalSessions > 0
    ? Math.max(...sessions.map(s => s.overallScore || 0))
    : 0;

  const recentScores = sessions.slice(0, 10).map(s => ({
    score: s.overallScore,
    date: s.completedAt,
    company: s.company,
    mode: s.mode,
  })).reverse();

  const user = await userModel.findById(userId).select("resumeUsageCount mockUsageCount plan");

  res.status(200).json(
    new ApiResponse(200, {
      totalSessions,
      avgScore,
      highestScore,
      recentScores,
      sessions: sessions.map(s => ({
        id: s._id,
        company: s.company === "resume" ? "Resume-Based" : (COMPANY_PACKS[s.company]?.name || s.company),
        role: s.role,
        mode: s.mode,
        score: s.overallScore,
        summary: s.summary,
        strengths: s.strengths,
        improvements: s.improvements,
        completedAt: s.completedAt,
        questionCount: s.questions?.length || 0,
      })),
      usage: {
        mockCount: user?.mockUsageCount || 0,
        resumeCount: user?.resumeUsageCount || 0,
        plan: user?.plan || "free",
      },
    }, "Progress fetched")
  );
});

export const getSessionController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);
  const { sessionId } = req.params;

  const session = await mockInterviewModel.findOne({ _id: sessionId, user: userId });
  if (!session) throw new ApiError(404, "Interview session not found");

  res.status(200).json(
    new ApiResponse(200, session, "Session fetched")
  );
});

export const listSessionsController = asyncHandler(async (req, res) => {
  const userId = getUserId(req);

  const sessions = await mockInterviewModel
    .find({ user: userId })
    .select("-questions")
    .sort({ createdAt: -1 });

  res.status(200).json(
    new ApiResponse(200, sessions, "Sessions fetched")
  );
});
