import { Router } from "express";
import { StudentController } from "./student.controller";

const router = Router();
const controller = new StudentController();

router.post("/", controller.create.bind(controller));
router.get("/", controller.list.bind(controller));
router.get("/class/:classId", controller.listByClass.bind(controller));
router.get("/:id", controller.getById.bind(controller));
router.put("/:id", controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));
router.put("/:id/reset-status", controller.resetStatus.bind(controller));

export default router;
