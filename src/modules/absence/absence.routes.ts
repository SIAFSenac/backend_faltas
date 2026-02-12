import { Router } from "express";
import { AbsenceController } from "./absence.controller";

const router = Router();
const controller = new AbsenceController();

router.post("/", controller.create);

export default router;
