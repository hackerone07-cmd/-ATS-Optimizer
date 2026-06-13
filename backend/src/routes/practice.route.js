import { Router } from "express";
import { authUser } from "../middlewares/auth.middlewares.js";
import { generateTestController, evaluateTestController, getPracticeUsageController } from "../controllers/practice.controller.js";

const practiceRouter = Router();

practiceRouter.get("/usage", authUser, getPracticeUsageController);
practiceRouter.post("/generate", authUser, generateTestController);
practiceRouter.post("/evaluate", authUser, evaluateTestController);

export default practiceRouter;
