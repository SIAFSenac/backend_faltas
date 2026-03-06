import { Router } from "express";
import { ClassController } from "./class.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
  validateQuery,
} from "../../shared/validation/validation";

const router = Router();
const controller = new ClassController();
const coordinationOnly = roleMiddleware(["COORDINATION", "SUPER_ADMIN"]);
const instructorOrCoordination = roleMiddleware([
  "INSTRUCTOR",
  "COORDINATION",
  "SUPER_ADMIN",
]);

const classCreateSchema = {
  name: { required: true, rules: [rules.nonEmptyString()] },
  course: { required: true, rules: [rules.nonEmptyString()] },
  instructorId: { required: true, rules: [rules.positiveInt()] },
};

const classUpdateSchema = {
  name: { required: false, rules: [rules.nonEmptyString()] },
  course: { required: false, rules: [rules.nonEmptyString()] },
  instructorId: { required: false, rules: [rules.positiveInt()] },
};

const idParamSchema = {
  id: { required: true, rules: [rules.positiveInt()] },
};

const listQuerySchema = {
  page: { required: false, rules: [rules.positiveInt()] },
  limit: { required: false, rules: [rules.positiveInt()] },
  q: { required: false, rules: [rules.maxLength(100)] },
};

router.get("/", instructorOrCoordination, validateQuery(listQuerySchema), controller.list.bind(controller));
router.get("/:id", instructorOrCoordination, validateParams(idParamSchema), controller.getById.bind(controller));
router.post("/", coordinationOnly, validateBody(classCreateSchema), controller.create.bind(controller));
router.put(
  "/:id",
  coordinationOnly,
  validateParams(idParamSchema),
  validateBody(classUpdateSchema, { atLeastOne: true }),
  controller.update.bind(controller)
);
router.delete("/:id", coordinationOnly, validateParams(idParamSchema), controller.delete.bind(controller));

export default router;
