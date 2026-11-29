import express from "express";
import { createUrl, getMyUrlsController } from "./url.controller.js";
import { optionalAuth, protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", optionalAuth, createUrl);
router.get("/my-urls", protect, getMyUrlsController);

export default router;
