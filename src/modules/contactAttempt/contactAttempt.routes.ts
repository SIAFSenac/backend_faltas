import { Router } from "express";
import { ContactAttemptController } from "./contactAttempt.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";

const router = Router();
const controller = new ContactAttemptController();

router.post("/", authMiddleware, controller.create);
router.get("/followup/:followUpId", authMiddleware, controller.listByFollowUp);

export default router;
