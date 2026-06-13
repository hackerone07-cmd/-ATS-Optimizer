import mongoose from "mongoose";

const readinessSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  company: { type: String, required: true },
  score: { type: Number, min: 0, max: 100 },
  gaps: [{ skill: String, severity: String, suggestion: String }],
  calculatedAt: { type: Date, default: Date.now },
}, { timestamps: true });

readinessSchema.index({ user: 1, company: 1 }, { unique: true });

export const readinessModel = mongoose.model("Readiness", readinessSchema);
