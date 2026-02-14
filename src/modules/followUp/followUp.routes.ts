import { Router } from "express";
import { FollowUpController } from "./followUp.controller";

const router = Router();
const controller = new FollowUpController();

router.get("/", controller.list);
router.post("/attempt", controller.attempt);
router.put("/advance/:id", controller.advance);
router.put("/resolve/:id", controller.resolve);
router.put("/confirm/:id", controller.confirm);

export default router;
