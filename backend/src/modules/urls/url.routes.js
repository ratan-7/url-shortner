import express from "express";
import {
  createUrl,
  getMyUrlsController,
  getUrlDetails,
  deleteUrlController,
} from "./url.controller.js";
import { optionalAuth, protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", optionalAuth, createUrl);
router.get("/my-urls", protect, getMyUrlsController);
router.get("/:urlId", protect, getUrlDetails);
router.delete("/:urlId", protect, deleteUrlController);

export default router;
