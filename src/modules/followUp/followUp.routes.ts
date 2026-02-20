import { Router } from "express";
import { FollowUpController } from "./followUp.controller";
import { authMiddleware } from "../../shared/middlewares/auth.middleware";
import {
  rules,
  validateBody,
  validateParams,
  validateQuery,
} from "../../shared/validation/validation";

const router = Router();
const controller = new FollowUpController();

const followUpAttemptSchema = {
  followUpId: { required: true, rules: [rules.positiveInt()] },
  notes: { required: false, rules: [rules.maxLength(500)] },
  success: { required: true, rules: [rules.boolean()] },
};

const idParamSchema = {
  id: { required: true, rules: [rules.positiveInt()] },
};

const studentIdParamSchema = {
  studentId: { required: true, rules: [rules.positiveInt()] },
};

const stepQuerySchema = {
  step: {
    required: true,
    rules: [
      rules.enumValues([
        "STEP_1_STUDENT_WPP",
        "STEP_2_RESPONSIBLE_WPP",
        "STEP_3_SCHOOL_CONTACT",
        "STEP_4_HOME_VISIT",
      ]),
    ],
  },
  page: { required: false, rules: [rules.positiveInt()] },
  limit: { required: false, rules: [rules.positiveInt()] },
};

const resolveBodySchema = {
  resolvedBy: {
    required: false,
    rules: [rules.enumValues(["INSTRUCTOR", "COORDINATION"])],
  },
};

const resolvedQuerySchema = {
  page: { required: false, rules: [rules.positiveInt()] },
  limit: { required: false, rules: [rules.positiveInt()] },
  resolvedBy: {
    required: false,
    rules: [rules.enumValues(["INSTRUCTOR", "COORDINATION"])],
  },
  studentId: { required: false, rules: [rules.positiveInt()] },
  q: { required: false, rules: [rules.maxLength(100)] },
};

// 🔵 Novo dashboard analítico
router.get("/summary", controller.summary);
router.get("/resolved", validateQuery(resolvedQuerySchema), controller.listResolved);

// 🔵 Novo kanban paginado por etapa
router.get("/", validateQuery(stepQuerySchema), controller.listByStep);

// 🔵 Registrar tentativa
router.post("/attempt", validateBody(followUpAttemptSchema), controller.attempt);

// 🔵 Fluxo
router.put("/advance/:id", validateParams(idParamSchema), controller.advance);
router.put(
  "/resolve/:id",
  validateParams(idParamSchema),
  validateBody(resolveBodySchema),
  controller.resolve
);
router.put("/confirm/:id", validateParams(idParamSchema), controller.confirm);
router.get("/:id/history", validateParams(idParamSchema), controller.getHistory);
router.put("/regress/:id", validateParams(idParamSchema), controller.regress);
router.get(
  "/student/:studentId",
  authMiddleware,
  validateParams(studentIdParamSchema),
  controller.listByStudent.bind(controller)
);




export default router;
