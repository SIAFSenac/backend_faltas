import { Router } from "express";
import { AbsenceController } from "./absence.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";

const router = Router();
const controller = new AbsenceController();

router.post("/", controller.create);
router.get("/student/:studentId", authMiddleware, controller.listByStudent);
router.put("/:id", authMiddleware, controller.update);
router.delete("/:id", authMiddleware, controller.delete);


export default router;
