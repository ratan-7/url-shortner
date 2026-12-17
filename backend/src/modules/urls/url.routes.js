import express from "express";
import {
  createUrl,
  getMyUrlsController,
  getUrlDetails,
  deleteUrlController,
  updateUrlStatusController,
  deleteGuestUrlController,
} from "./url.controller.js";
import { optionalAuth, protect } from "../../middleware/auth.middleware.js";

const router = express.Router();

router.post("/", optionalAuth, createUrl);
router.get("/my-urls", protect, getMyUrlsController);

router.delete("/guest/:urlId", deleteGuestUrlController);

router.get("/:urlId", protect, getUrlDetails);
router.delete("/:urlId", protect, deleteUrlController);
router.patch("/:urlId/status", protect, updateUrlStatusController);

export default router;
