import { Router } from "express";
import { ResponsibleController } from "./responsible.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new ResponsibleController();

const responsibleCreateSchema = {
  name: { required: true, rules: [rules.nonEmptyString()] },
  relationship: { required: true, rules: [rules.nonEmptyString()] },
  phone: { required: true, rules: [rules.nonEmptyString(), rules.maxLength(30)] },
  email: { required: false, rules: [rules.email()] },
  address: { required: false, rules: [rules.maxLength(200)] },
  primaryContact: { required: false, rules: [rules.boolean()] },
  studentId: { required: true, rules: [rules.positiveInt()] },
};

const responsibleUpdateSchema = {
  name: { required: false, rules: [rules.nonEmptyString()] },
  relationship: { required: false, rules: [rules.nonEmptyString()] },
  phone: { required: false, rules: [rules.nonEmptyString(), rules.maxLength(30)] },
  email: { required: false, rules: [rules.email()] },
  address: { required: false, rules: [rules.maxLength(200)] },
  primaryContact: { required: false, rules: [rules.boolean()] },
};

const idParamSchema = {
  id: { required: true, rules: [rules.positiveInt()] },
};

const studentIdParamSchema = {
  studentId: { required: true, rules: [rules.positiveInt()] },
};

/* ===========================
   RESPONSIBLE ROUTES
=========================== */

// Criar responsável
router.post(
  "/",
  authMiddleware,
  validateBody(responsibleCreateSchema),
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
  validateParams(studentIdParamSchema),
  controller.listByStudent.bind(controller)
);

// Atualizar responsável
router.put(
  "/:id",
  authMiddleware,
  validateParams(idParamSchema),
  validateBody(responsibleUpdateSchema, { atLeastOne: true }),
  controller.update.bind(controller)
);

// Excluir responsável
router.delete(
  "/:id",
  authMiddleware,
  validateParams(idParamSchema),
  controller.delete.bind(controller)
);

export default router;
