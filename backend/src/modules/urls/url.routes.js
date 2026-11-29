import express from "express";
import { createUrl } from "./url.controller.js";
import { optionalAuth } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", optionalAuth, createUrl);

export default router;
