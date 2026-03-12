import { Router } from "express";
import AuthController from "../controllers/auth.controller";
import { optionalAuth } from "../../../middleware/auth.middleware";

const router = Router();

router.post("/login", AuthController.login.bind(AuthController));
router.post("/register", AuthController.register.bind(AuthController));
router.post("/refresh", AuthController.refreshToken.bind(AuthController));
router.post(
  "/logout",
  optionalAuth,
  AuthController.logout.bind(AuthController),
);
router.post("/set-password", AuthController.setPassword.bind(AuthController));

export default router;
