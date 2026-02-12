import { Router } from "express";
import { InstructorController } from "./instructor.controller";

const router = Router();
const controller = new InstructorController();

router.post("/", controller.create);
router.get("/", controller.list);

export default router;
