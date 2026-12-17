import express from "express";
import { getAnalytics } from "./analytics.controller.js";
import{optionalAuth} from "../../middleware/auth.middleware.js"

const router = express.Router();

router.get("/:urlId", optionalAuth, getAnalytics);

export default router;
