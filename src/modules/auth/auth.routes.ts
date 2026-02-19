import { Router } from "express";
import { AuthController } from "./auth.controller";
import { rules, validateBody } from "../../shared/validation/validation";

const router = Router();
const controller = new AuthController();

const loginSchema = {
  email: { required: true, rules: [rules.email()] },
  password: { required: true, rules: [rules.minLength(1)] },
};

router.post("/login", validateBody(loginSchema), controller.login);

export default router;
