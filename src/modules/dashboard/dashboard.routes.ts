import { Router } from "express";
import { DashboardController } from "./dashboard.controller";

const router = Router();
const controller = new DashboardController();

router.get("/analytics", controller.analytics);

export default router;
