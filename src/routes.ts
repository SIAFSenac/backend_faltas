import { Router } from "express";
import absenceRoutes from "./modules/absence/absence.routes";
import instructorRoutes from "./modules/instrutor/instructor.routes";
import classRoutes from "./modules/turma/class.routes";
import studentRoutes from "./modules/aluno/student.routes";

const router = Router();

router.use("/absences", absenceRoutes);
router.use("/instructors", instructorRoutes);
router.use("/classes", classRoutes);
router.use("/students", studentRoutes);

export default router;
