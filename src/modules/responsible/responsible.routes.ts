import { Router } from "express";
import { ResponsibleController } from "./responsible.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";

const router = Router();
const controller = new ResponsibleController();

/* ===========================
   RESPONSIBLE ROUTES
=========================== */

// Criar responsável
router.post(
  "/",
  authMiddleware,
  controller.create.bind(controller)
);

// Listar todos
router.get(
  "/",
  authMiddleware,
  controller.list.bind(controller)
);

// Listar por aluno
router.get(
  "/student/:studentId",
  authMiddleware,
  controller.listByStudent.bind(controller)
);

// Atualizar responsável
router.put(
  "/:id",
  authMiddleware,
  controller.update.bind(controller)
);

// Excluir responsável
router.delete(
  "/:id",
  authMiddleware,
  controller.delete.bind(controller)
);

export default router;
