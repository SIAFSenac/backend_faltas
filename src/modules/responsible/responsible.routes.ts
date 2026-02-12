import { Router } from "express";
import { ResponsibleController } from "./responsible.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";

const router = Router();
const controller = new ResponsibleController();

router.post("/", authMiddleware, controller.create);
router.get("/", authMiddleware, controller.list);
router.get("/student/:studentId", authMiddleware, controller.listByStudent);
router.put("/:id", authMiddleware, controller.update);
router.delete("/:id", authMiddleware, controller.delete);

export default router;
