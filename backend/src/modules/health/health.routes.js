import express from "express";
import {
  healthCheck,
  readinessCheck,
  workerHealthCheck,
} from "./health.controller.js";

const router = express.Router();

router.get("/", healthCheck);
router.get("/ready", readinessCheck);
router.get("/worker", workerHealthCheck);

export default router;
