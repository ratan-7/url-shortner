import mongoose from "mongoose";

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

export { healthCheck, readinessCheck };
