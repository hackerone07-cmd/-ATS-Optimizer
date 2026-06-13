import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  task: { type: String, required: true },
  duration: { type: String },
  completed: { type: Boolean, default: false },
}, { _id: false });

const dayPlanSchema = new mongoose.Schema({
  day: { type: Number, required: true },
  focus: { type: String, required: true },
  tasks: [taskSchema],
  completed: { type: Boolean, default: false },
}, { _id: false });

const personalizedPlanSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  assessmentRef: { type: mongoose.Schema.Types.ObjectId, ref: "SkillAssessment" },
  days: [dayPlanSchema],
  totalDays: { type: Number, default: 30 },
  currentDay: { type: Number, default: 1 },
  startedAt: { type: Date, default: Date.now },
  completedAt: { type: Date },
}, { timestamps: true });

export const personalizedPlanModel = mongoose.model("PersonalizedPlan", personalizedPlanSchema);
