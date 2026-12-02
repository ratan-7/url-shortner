import express from "express";
import { redirectUser } from "./redirect.controller.js";
import { rateLimiter } from "../../middleware/rateLimiter.js";

const router = express.Router();

router.get("/:shortCode", rateLimiter, redirectUser);

export default router;
