import { Router } from "express";
import { InstructorController } from "./instructor.controller";

const router = Router();
const controller = new InstructorController();

router.post("/", controller.create);
router.get("/", controller.list);
router.put("/:id", controller.update);
router.put("/:id/reset-password", controller.resetPassword);
router.delete("/:id", controller.delete);



export default router;
