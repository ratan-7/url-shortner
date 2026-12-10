import mongoose from "mongoose";
import { workerHealth } from "../../infrastructure/queue/analytics.worker.js";

const healthCheck = (req, res) => {
  return res.status(200).json({
    success: true,
    status: "OK",
    message: "Server is running",
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
};

const readinessCheck = (req, res) => {
  const isDatabaseConnected = mongoose.connection.readyState === 1;

  if (!isDatabaseConnected) {
    return res.status(503).json({
      success: false,
      status: "NOT READY",
      message: "Database connection is unavailable",
    });
  }

  return res.status(200).json({
    success: true,
    status: "READY",
    message: "Server and database are ready",
    database: "Connected",
    timestamp: new Date().toISOString(),
  });
};

const workerHealthCheck = (req, res) => {
  const isHealthy = workerHealth.isRunning;

  return res.status(isHealthy ? 200 : 503).json({
    success: isHealthy,
    status: isHealthy ? "HEALTHY" : "UNHEALTHY",
    worker: workerHealth,
    timestamp: new Date().toISOString(),
  });
};

export { healthCheck, readinessCheck, workerHealthCheck };
