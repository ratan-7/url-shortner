import express from "express";
import {
  register,
  login,
  getMe,
  getSession,
  logout,
  googleLogin,
} from "./user.controller.js";
import { loginLimiter, registerLimiter } from "../../middleware/rateLimiter.js";
import { protect, optionalAuth } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/register", registerLimiter, register);
router.post("/login", loginLimiter, login);
router.post("/google", loginLimiter, googleLogin);

router.get("/session", optionalAuth, getSession);
router.get("/me", protect, getMe);

router.post("/logout", logout);

export default router;
