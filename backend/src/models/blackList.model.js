import mongoose from "mongoose";

const blackListTokenSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: [true, "Token is required to be added in the blacklist"],
      unique: true,
    },
    expiresAt: {
      type: Date,
      default: () => new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      index: { expires: 0 }, // TTL index - auto-delete when expiresAt passes
    },
  },
  { timestamps: true }
);

const tokenBlacklistModel = mongoose.model("blacklistTokens", blackListTokenSchema);

export default tokenBlacklistModel;
