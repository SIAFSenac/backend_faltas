import { Router } from "express";
import { AdminController } from "./admin.controller";
import { authorizeRole } from "../../shared/middlewares/role.middleware";

const router = Router();
const controller = new AdminController();

router.post("/classes", authorizeRole(["SUPER_ADMIN"]), controller.createClass);
router.put("/classes/:id", authorizeRole(["SUPER_ADMIN"]), controller.updateClass);
router.delete("/classes/:id", authorizeRole(["SUPER_ADMIN"]), controller.deleteClass);

router.post("/students", authorizeRole(["SUPER_ADMIN"]), controller.createStudent);
router.put("/students/:id", authorizeRole(["SUPER_ADMIN"]), controller.updateStudent);
router.delete("/students/:id", authorizeRole(["SUPER_ADMIN"]), controller.deleteStudent);

router.post("/responsibles", authorizeRole(["SUPER_ADMIN"]), controller.createResponsible);
router.put("/responsibles/:id", authorizeRole(["SUPER_ADMIN"]), controller.updateResponsible);
router.delete("/responsibles/:id", authorizeRole(["SUPER_ADMIN"]), controller.deleteResponsible);

router.put("/users/:id/reset-password", authorizeRole(["SUPER_ADMIN"]), controller.resetPassword);

export default router;
