import { Router } from "express";
import absenceRoutes from "./modules/absence/absence.routes";
import instructorRoutes from "./modules/instrutor/instructor.routes";
import classRoutes from "./modules/turma/class.routes";
import studentRoutes from "./modules/aluno/student.routes";
import authRoutes from "./modules/auth/auth.routes";
import responsibleRoutes from "./modules/responsible/responsible.routes";
import contactAttemptRoutes from "./modules/contactAttempt/contactAttempt.routes";
import followUpRoutes from "./modules/followUp/followUp.routes";
import dashboardRoutes from "./modules/dashboard/dashboard.routes";
import seedsRoutes from "./modules/instrutor/seeds.routes";
import { authMiddleware } from "./shared/middlewares/auth.middleware";





const router = Router();

router.use("/auth", authRoutes);
router.use("/seed", seedsRoutes);
router.use(authMiddleware);

router.use("/absences", absenceRoutes);
router.use("/instructors", instructorRoutes);
router.use("/classes", classRoutes);
router.use("/students", studentRoutes);
router.use("/responsibles", responsibleRoutes);
router.use("/contact-attempts", contactAttemptRoutes);
router.use("/followups", followUpRoutes);
router.use("/dashboard", dashboardRoutes);

export default router;
