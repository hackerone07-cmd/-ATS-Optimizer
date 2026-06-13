import { Router } from "express";
import { authUser } from "../middlewares/auth.middlewares.js";
import { checkMockUsageLimit, checkResumeUsageLimit } from "../middlewares/mockUsage.middleware.js";
import upload from "../middlewares/file.middleware.js";
import {
  startInterviewController,
  startResumeInterviewController,
  getQuestionController,
  submitAnswerController,
  getSessionController,
  listSessionsController,
  progressController,
} from "../controllers/mockInterview.controller.js";

const mockRouter = Router();

mockRouter.post("/start", authUser, checkMockUsageLimit, startInterviewController);
mockRouter.post("/start-resume", authUser, checkResumeUsageLimit, upload.single("resume"), startResumeInterviewController);
mockRouter.get("/question/:sessionId", authUser, getQuestionController);
mockRouter.post("/answer/:sessionId", authUser, submitAnswerController);
mockRouter.get("/session/:sessionId", authUser, getSessionController);
mockRouter.get("/sessions", authUser, listSessionsController);
mockRouter.get("/progress", authUser, progressController);

export default mockRouter;
