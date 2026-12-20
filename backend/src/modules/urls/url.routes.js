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
import { validateObjectId } from "../../middleware/validateObjectId.js";

const router = express.Router();

router.post("/", optionalAuth, createUrl);
router.get("/my-urls", protect, getMyUrlsController);

router.delete("/guest/:urlId", deleteGuestUrlController);

router.get("/:urlId", protect, validateObjectId("urlId"), getUrlDetails);
router.delete(
  "/:urlId",
  protect,
  validateObjectId("urlId"),
  deleteUrlController,
);
router.patch(
  "/:urlId/status",
  protect,
  validateObjectId("urlId"),
  updateUrlStatusController,
);

export default router;
