import { Router } from "express";
import { ClassController } from "./class.controller";

const router = Router();
const controller = new ClassController();

router.get("/", controller.list.bind(controller));
router.get("/:id", controller.getById.bind(controller));
router.post("/", controller.create.bind(controller));
router.put("/:id", controller.update.bind(controller));
router.delete("/:id", controller.delete.bind(controller));

export default router;
