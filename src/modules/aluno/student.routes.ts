import { Router } from "express";
import { StudentController } from "./student.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
  validateQuery,
} from "../../shared/validation/validation";

const router = Router();
const controller = new StudentController();
const coordinationOnly = roleMiddleware(["COORDINATION", "SUPER_ADMIN"]);
const instructorOrCoordination = roleMiddleware([
  "INSTRUCTOR",
  "COORDINATION",
  "SUPER_ADMIN",
]);

const studentCreateSchema = {
  name: { required: true, rules: [rules.nonEmptyString()] },
  registrationNumber: { required: true, rules: [rules.nonEmptyString()] },
  phone: { required: false, rules: [rules.maxLength(30)] },
  classId: { required: true, rules: [rules.positiveInt()] },
};

const studentUpdateSchema = {
  name: { required: false, rules: [rules.nonEmptyString()] },
  registrationNumber: { required: false, rules: [rules.nonEmptyString()] },
  phone: { required: false, rules: [rules.maxLength(30)] },
  classId: { required: false, rules: [rules.positiveInt()] },
};

const idParamSchema = {
  id: { required: true, rules: [rules.positiveInt()] },
};

const classIdParamSchema = {
  classId: { required: true, rules: [rules.positiveInt()] },
};

const paginationQuerySchema = {
  page: { required: false, rules: [rules.positiveInt()] },
  limit: { required: false, rules: [rules.positiveInt()] },
};

router.post("/", coordinationOnly, validateBody(studentCreateSchema), controller.create.bind(controller));
router.get("/", coordinationOnly, validateQuery(paginationQuerySchema), controller.list.bind(controller));
router.get(
  "/class/:classId",
  instructorOrCoordination,
  validateParams(classIdParamSchema),
  validateQuery(paginationQuerySchema),
  controller.listByClass.bind(controller)
);
router.get("/:id", coordinationOnly, validateParams(idParamSchema), controller.getById.bind(controller));
router.put(
  "/:id",
  coordinationOnly,
  validateParams(idParamSchema),
  validateBody(studentUpdateSchema, { atLeastOne: true }),
  controller.update.bind(controller)
);
router.delete("/:id", coordinationOnly, validateParams(idParamSchema), controller.delete.bind(controller));
router.put(
  "/:id/reset-status",
  coordinationOnly,
  validateParams(idParamSchema),
  controller.resetStatus.bind(controller)
);

export default router;
