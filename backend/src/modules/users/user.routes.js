import express from "express";
import { register, login } from "./user.controller.js";
import {
  loginLimiter,
  registerLimiter,
} from "../../middleware/rateLimiter.js";

const router = express.Router();

router.post("/register",registerLimiter, register);
router.post("/login",loginLimiter, login);

export default router;
