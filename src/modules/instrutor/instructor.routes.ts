import { Router } from "express";
import { InstructorController } from "./instructor.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
  validateQuery,
} from "../../shared/validation/validation";

const router = Router();
const controller = new InstructorController();
const coordinationOnly = roleMiddleware(["COORDINATION", "SUPER_ADMIN"]);

const instructorCreateSchema = {
  name: { required: true, rules: [rules.nonEmptyString()] },
  email: { required: true, rules: [rules.email()] },
  password: { required: true, rules: [rules.minLength(6)] },
  role: {
    required: true,
    rules: [rules.enumValues(["INSTRUCTOR", "COORDINATION", "SUPER_ADMIN"])],
  },
};

const instructorUpdateSchema = {
  name: { required: false, rules: [rules.nonEmptyString()] },
  role: {
    required: false,
    rules: [rules.enumValues(["INSTRUCTOR", "COORDINATION", "SUPER_ADMIN"])],
  },
};

const idParamSchema = {
  id: { required: true, rules: [rules.positiveInt()] },
};

const listQuerySchema = {
  page: { required: false, rules: [rules.positiveInt()] },
  limit: { required: false, rules: [rules.positiveInt()] },
  role: {
    required: false,
    rules: [rules.enumValues(["INSTRUCTOR", "COORDINATION", "SUPER_ADMIN"])],
  },
  q: { required: false, rules: [rules.maxLength(100)] },
};

router.post("/", coordinationOnly, validateBody(instructorCreateSchema), controller.create);
router.get("/", coordinationOnly, validateQuery(listQuerySchema), controller.list);
router.put(
  "/:id",
  coordinationOnly,
  validateParams(idParamSchema),
  validateBody(instructorUpdateSchema, { atLeastOne: true }),
  controller.update
);
router.put(
  "/:id/reset-password",
  coordinationOnly,
  validateParams(idParamSchema),
  controller.resetPassword
);
router.delete("/:id", coordinationOnly, validateParams(idParamSchema), controller.delete);

export default router;
