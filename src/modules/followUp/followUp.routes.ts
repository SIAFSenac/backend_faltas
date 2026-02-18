import { Router } from "express";
import { FollowUpController } from "./followUp.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";

const router = Router();
const controller = new FollowUpController();

// 🔵 Novo dashboard analítico
router.get("/summary", controller.summary);

// 🔵 Novo kanban paginado por etapa
router.get("/", controller.listByStep);

// 🔵 Registrar tentativa
router.post("/attempt", controller.attempt);

// 🔵 Fluxo
router.put("/advance/:id", controller.advance);
router.put("/resolve/:id", controller.resolve);
router.put("/confirm/:id", controller.confirm);
router.get("/:id/history", controller.getHistory);
router.put("/regress/:id", controller.regress);
router.get("/student/:studentId", authMiddleware, controller.listByStudent.bind(controller));




export default router;
