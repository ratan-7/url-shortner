import app from "./app.js";
import connectDB from "./infrastructure/database/connection.js";
import { connectRedis } from "./infrastructure/redis/connection.js";
import { env } from "./config/env.js";
import { startAnalyticsWorker } from "./infrastructure/queue/analytics.worker.js";

const startServer = async () => {
  try {
    await connectDB();
    try {
      await connectRedis();
      startAnalyticsWorker();
      console.log("Analytics Worker Started");
    } catch (error) {
      console.error(
        "Redis unavailable. Queue and cache unavailable:",
        error.message,
      );
    }
    app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });
  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
