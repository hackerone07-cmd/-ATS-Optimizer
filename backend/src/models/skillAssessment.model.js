import mongoose from "mongoose";

const answerSchema = new mongoose.Schema({
  question: { type: String, required: true },
  category: { type: String, required: true },
  userAnswer: { type: String, default: "" },
  score: { type: Number, min: 0, max: 10 },
  feedback: { type: String },
}, { _id: false });

const skillAssessmentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  status: { type: String, enum: ["pending", "completed"], default: "pending" },
  answers: [answerSchema],
  overallScore: { type: Number },
  strengths: [String],
  weaknesses: [String],
  completedAt: { type: Date },
}, { timestamps: true });

export const skillAssessmentModel = mongoose.model("SkillAssessment", skillAssessmentSchema);
