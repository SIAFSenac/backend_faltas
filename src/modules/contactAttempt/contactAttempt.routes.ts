import { Router } from "express";
import { ContactAttemptController } from "./contactAttempt.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
} from "../../shared/validation/validation";

const router = Router();
const controller = new ContactAttemptController();
const instructorOrCoordination = roleMiddleware([
  "INSTRUCTOR",
  "COORDINATION",
  "SUPER_ADMIN",
]);

const contactAttemptCreateSchema = {
  followUpId: { required: true, rules: [rules.positiveInt()] },
  instructorId: { required: false, rules: [rules.positiveInt()] },
  contactType: {
    required: true,
    rules: [rules.enumValues(["PHONE", "WHATSAPP", "EMAIL", "IN_PERSON"])],
  },
  result: {
    required: true,
    rules: [rules.enumValues(["SUCCESS", "NO_RESPONSE", "INVALID_NUMBER", "REFUSED"])],
  },
  notes: { required: false, rules: [rules.maxLength(500)] },
};

const followUpIdParamSchema = {
  followUpId: { required: true, rules: [rules.positiveInt()] },
};

router.post(
  "/",
  instructorOrCoordination,
  validateBody(contactAttemptCreateSchema),
  controller.create
);
router.get(
  "/followup/:followUpId",
  instructorOrCoordination,
  validateParams(followUpIdParamSchema),
  controller.listByFollowUp
);

export default router;
