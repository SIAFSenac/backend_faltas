import { Router } from "express";
import { InstructorController } from "./instructor.controller";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new InstructorController();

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

router.post("/", validateBody(instructorCreateSchema), controller.create);
router.get("/", controller.list);
router.put(
  "/:id",
  validateParams(idParamSchema),
  validateBody(instructorUpdateSchema, { atLeastOne: true }),
  controller.update
);
router.put(
  "/:id/reset-password",
  validateParams(idParamSchema),
  controller.resetPassword
);
router.delete("/:id", validateParams(idParamSchema), controller.delete);



export default router;
