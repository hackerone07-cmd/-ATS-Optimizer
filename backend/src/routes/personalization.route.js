import { Router } from "express";
import { authUser } from "../middlewares/auth.middlewares.js";
import {
  getAssessmentController,
  submitAssessmentController,
  getPlanController,
  updateDayController,
  getReadinessController,
  getAllReadinessController,
  hasAssessmentController,
} from "../controllers/personalization.controller.js";

const personalizationRouter = Router();

personalizationRouter.get("/assessment", authUser, getAssessmentController);
personalizationRouter.post("/assessment/submit", authUser, submitAssessmentController);
personalizationRouter.get("/plan", authUser, getPlanController);
personalizationRouter.post("/plan/update-day", authUser, updateDayController);
personalizationRouter.get("/readiness/:company", authUser, getReadinessController);
personalizationRouter.get("/readiness", authUser, getAllReadinessController);
personalizationRouter.get("/status", authUser, hasAssessmentController);

export default personalizationRouter;
