import { Router } from "express";
import { ClassController } from "./class.controller";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new ClassController();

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

router.get("/", controller.list.bind(controller));
router.get("/:id", validateParams(idParamSchema), controller.getById.bind(controller));
router.post("/", validateBody(classCreateSchema), controller.create.bind(controller));
router.put(
  "/:id",
  validateParams(idParamSchema),
  validateBody(classUpdateSchema, { atLeastOne: true }),
  controller.update.bind(controller)
);
router.delete("/:id", validateParams(idParamSchema), controller.delete.bind(controller));

export default router;
