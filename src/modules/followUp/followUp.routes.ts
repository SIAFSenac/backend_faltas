import { Router } from "express";
import { FollowUpController } from "./followUp.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import {
  rules,
  validateBody,
  validateParams,
  validateQuery,
} from "../../shared/validation/validation";

const router = Router();
const controller = new FollowUpController();

const coordinationOnly = roleMiddleware(["COORDINATION", "SUPER_ADMIN"]);
const instructorOrCoordination = roleMiddleware([
  "INSTRUCTOR",
  "COORDINATION",
  "SUPER_ADMIN",
]);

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

router.get("/summary", coordinationOnly, controller.summary.bind(controller));
router.get("/resolved", coordinationOnly, validateQuery(resolvedQuerySchema), controller.listResolved.bind(controller));
router.get("/", coordinationOnly, validateQuery(stepQuerySchema), controller.listByStep.bind(controller));

router.post("/attempt", coordinationOnly, validateBody(followUpAttemptSchema), controller.attempt.bind(controller));

router.put("/advance/:id", coordinationOnly, validateParams(idParamSchema), controller.advance.bind(controller));
router.put(
  "/resolve/:id",
  instructorOrCoordination,
  validateParams(idParamSchema),
  validateBody(resolveBodySchema),
  controller.resolve.bind(controller)
);
router.put("/confirm/:id", coordinationOnly, validateParams(idParamSchema), controller.confirm.bind(controller));
router.get("/:id/history", coordinationOnly, validateParams(idParamSchema), controller.getHistory.bind(controller));
router.put("/regress/:id", coordinationOnly, validateParams(idParamSchema), controller.regress.bind(controller));
router.get(
  "/student/:studentId",
  instructorOrCoordination,
  validateParams(studentIdParamSchema),
  controller.listByStudent.bind(controller)
);

export default router;
