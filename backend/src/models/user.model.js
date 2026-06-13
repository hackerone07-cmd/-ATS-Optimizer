import mongoose from "mongoose";
import bcrypt from "bcrypt";

const userSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  plan: {
    type: String,
    enum: ["free", "pro", "lifetime"],
    default: "free",
  },
  razorpayCustomerId: { type: String },
  razorpaySubscriptionId: { type: String },
  subscriptionStatus: {
    type: String,
    enum: ["active", "inactive", "cancelled", "expired"],
    default: "inactive",
  },
  usageCount: { type: Number, default: 0 },
  usageResetDate: { type: Date },
  mockUsageCount: { type: Number, default: 0 },
  mockUsageResetDate: { type: Date },
  resumeUsageCount: { type: Number, default: 0 },
  resumeUsageResetDate: { type: Date },
  practiceUsageCount: { type: Number, default: 0 },
  practiceUsageResetDate: { type: Date },
  createdAt: { type: Date, default: Date.now },
});

// Hash password before saving
userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
  
});

// Compare password method for login
userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const userModel = mongoose.model("User", userSchema);

export default userModel;