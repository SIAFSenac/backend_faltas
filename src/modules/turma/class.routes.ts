import { Router } from "express";
import { ClassController } from "./class.controller";

const router = Router();
const controller = new ClassController();

router.post("/", controller.create);
router.get("/", controller.list);

export default router;
