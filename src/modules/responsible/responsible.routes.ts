import { Router } from "express";
import { ResponsibleController } from "./responsible.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new ResponsibleController();
const coordinationOnly = roleMiddleware(["COORDINATION", "SUPER_ADMIN"]);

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

router.post(
  "/",
  coordinationOnly,
  validateBody(responsibleCreateSchema),
  controller.create.bind(controller)
);

router.get(
  "/",
  coordinationOnly,
  controller.list.bind(controller)
);

router.get(
  "/student/:studentId",
  coordinationOnly,
  validateParams(studentIdParamSchema),
  controller.listByStudent.bind(controller)
);

router.put(
  "/:id",
  coordinationOnly,
  validateParams(idParamSchema),
  validateBody(responsibleUpdateSchema, { atLeastOne: true }),
  controller.update.bind(controller)
);

router.delete(
  "/:id",
  coordinationOnly,
  validateParams(idParamSchema),
  controller.delete.bind(controller)
);

export default router;
