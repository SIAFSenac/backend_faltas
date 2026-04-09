import { Router } from "express";
import { InstructorController } from "./instructor.controller";

const router = Router();
const controller = new InstructorController();

router.post("/", controller.seed);

export default router;