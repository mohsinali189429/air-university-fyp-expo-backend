import { Router } from "express";
import {
  forgotPassword,
  login,
  register,
  resetPassword,
  verifyEmail,
  verifyResetToken,
} from "../controllers/authController.js";

const router = Router();

router.post("/register", register);
router.post("/verify-email", verifyEmail);
router.post("/login", login);
router.post("/forgot-password", forgotPassword);
router.post("/verify-reset-token", verifyResetToken);
router.post("/reset-password", resetPassword);

export default router;
