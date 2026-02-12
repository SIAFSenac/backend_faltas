import { Router } from "express";
import { StudentController } from "./student.controller";

const router = Router();
const controller = new StudentController();

router.post("/", controller.create);
router.get("/", controller.list);

export default router;
