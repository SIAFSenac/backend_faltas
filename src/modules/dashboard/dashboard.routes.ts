import { Router } from "express";
import { DashboardController } from "./dashboard.controller";
import { roleMiddleware } from "../../shared/middlewares/role.middleware";
import { rules, validateQuery } from "../../shared/validation/validation";

const router = Router();
const controller = new DashboardController();
const coordinationOnly = roleMiddleware(["COORDINATION", "SUPER_ADMIN"]);

const evadedQuerySchema = {
  page: { required: false, rules: [rules.positiveInt()] },
  limit: { required: false, rules: [rules.positiveInt()] },
  classId: { required: false, rules: [rules.positiveInt()] },
  q: { required: false, rules: [rules.maxLength(100)] },
};

const attendanceReportQuerySchema = {
  startDate: { required: true, rules: [rules.dateOnly()] },
  endDate: { required: true, rules: [rules.dateOnly()] },
  classId: { required: false, rules: [rules.positiveInt()] },
};

router.get("/analytics", coordinationOnly, controller.analytics.bind(controller));
router.get(
  "/evaded-students",
  coordinationOnly,
  validateQuery(evadedQuerySchema),
  controller.evadedStudents.bind(controller)
);
router.get(
  "/attendance-report",
  coordinationOnly,
  validateQuery(attendanceReportQuerySchema),
  controller.attendanceReport.bind(controller)
);

export default router;
