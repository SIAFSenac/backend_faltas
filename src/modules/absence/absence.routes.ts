import { Router } from "express";
import { AbsenceController } from "./absence.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new AbsenceController();

const absenceCreateSchema = {
  studentId: { required: true, rules: [rules.positiveInt()] },
  instructorId: { required: true, rules: [rules.positiveInt()] },
  date: { required: true, rules: [rules.dateOnly()] },
  reason: { required: false, rules: [rules.maxLength(500)] },
};

const absenceUpdateSchema = {
  date: { required: false, rules: [rules.dateOnly()] },
  reason: { required: false, rules: [rules.maxLength(500)] },
};

const idParamSchema = {
  id: { required: true, rules: [rules.positiveInt()] },
};

const studentIdParamSchema = {
  studentId: { required: true, rules: [rules.positiveInt()] },
};

router.post("/", validateBody(absenceCreateSchema), controller.create);
router.get(
  "/student/:studentId",
  authMiddleware,
  validateParams(studentIdParamSchema),
  controller.listByStudent
);
router.put(
  "/:id",
  authMiddleware,
  validateParams(idParamSchema),
  validateBody(absenceUpdateSchema, { atLeastOne: true }),
  controller.update
);
router.delete(
  "/:id",
  authMiddleware,
  validateParams(idParamSchema),
  controller.delete
);


export default router;
