import mongoose from "mongoose";

const interviewAnswerSchema = new mongoose.Schema({
  question: { type: String, required: true },
  type: { type: String, enum: ["technical", "behavioral", "coding"], required: true },
  userAnswer: { type: String, default: "" },
  score: { type: Number, min: 0, max: 10 },
  feedback: { type: String },
  modelAnswer: { type: String },
  code: { type: String },
}, { _id: false });

const mockInterviewSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  company: { type: String, required: true },
  role: { type: String, default: "General" },
  mode: { type: String, enum: ["company", "resume"], default: "company" },
  resumeText: { type: String },
  status: {
    type: String,
    enum: ["in_progress", "completed", "cancelled"],
    default: "in_progress",
  },
  currentQuestionIndex: { type: Number, default: 0 },
  questions: [interviewAnswerSchema],
  overallScore: { type: Number },
  summary: { type: String },
  insights: { type: mongoose.Schema.Types.Mixed },
  strengths: [{ type: String }],
  improvements: [{ type: String }],
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
}, { timestamps: true });

export const mockInterviewModel = mongoose.model("MockInterview", mockInterviewSchema);
