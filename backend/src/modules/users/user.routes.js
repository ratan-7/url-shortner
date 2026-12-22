import express from "express";
import {
  register,
  login,
  getMe,
  logout,
  googleLogin,
} from "./user.controller.js";
import { loginLimiter, registerLimiter } from "../../middleware/rateLimiter.js";
import { protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/google", loginLimiter, googleLogin);

router.get("/me", protect, getMe);

router.post("/logout", logout);

export default router;
