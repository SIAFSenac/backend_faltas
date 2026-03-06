import { Router } from "express";
import { AbsenceController } from "./absence.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new AbsenceController();
const instructorOrCoordination = roleMiddleware([
  "INSTRUCTOR",
  "COORDINATION",
  "SUPER_ADMIN",
]);

const absenceCreateSchema = {
  studentId: { required: true, rules: [rules.positiveInt()] },
  instructorId: { required: false, rules: [rules.positiveInt()] },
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

router.post("/", instructorOrCoordination, validateBody(absenceCreateSchema), controller.create.bind(controller));
router.get(
  "/student/:studentId",
  instructorOrCoordination,
  validateParams(studentIdParamSchema),
  controller.listByStudent.bind(controller)
);
router.put(
  "/:id",
  instructorOrCoordination,
  validateParams(idParamSchema),
  validateBody(absenceUpdateSchema, { atLeastOne: true }),
  controller.update.bind(controller)
);
router.delete(
  "/:id",
  instructorOrCoordination,
  validateParams(idParamSchema),
  controller.delete.bind(controller)
);

export default router;
