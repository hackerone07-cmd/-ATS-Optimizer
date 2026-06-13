import { Router } from "express";
import { authUser } from "../middlewares/auth.middlewares.js";
import {
  createOrderController,
  verifyOrderController,
  getUsageController,
  getAllUsageController,
  getPlansController,
  cancelSubscriptionController,
} from "../controllers/subscription.controller.js";

const subscriptionRouter = Router();

subscriptionRouter.get("/plans", getPlansController);
subscriptionRouter.post("/create-order", authUser, createOrderController);
subscriptionRouter.post("/verify", authUser, verifyOrderController);
subscriptionRouter.get("/usage", authUser, getUsageController);
subscriptionRouter.get("/all-usage", authUser, getAllUsageController);
subscriptionRouter.post("/cancel", authUser, cancelSubscriptionController);

export default subscriptionRouter;
