import app from "./app.js";
import connectDB from "./infrastructure/database/connection.js";
import {
  connectRedis,
  redisClient,
} from "./infrastructure/redis/connection.js";
import { env } from "./config/env.js";
import { startAnalyticsWorker } from "./infrastructure/queue/analytics.worker.js";
import { startOutboxPublisher } from "./infrastructure/queue/outbox.publisher.js";

const startServer = async () => {
  let analyticsWorker = null;
  let server = null;
  let publisherTimer = null;
  try {
    await connectDB();

    const startBackgroundServices = () => {
      try {
        if (!analyticsWorker) {
          analyticsWorker = startAnalyticsWorker();
          console.log("Analytics Worker Started");
        }

        if (!publisherTimer) {
          publisherTimer = startOutboxPublisher();
          console.log("Outbox Publisher Started");
        }
      } catch (error) {
        console.error("Background services startup failed:", error.message);
      }
    };

    redisClient.on("ready", startBackgroundServices);

    void connectRedis().catch((error) => {
      console.error("Redis connection failed:", error.message);
    });
    server = app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });

    const shutdown = async (signal) => {
      redisClient.off("ready", startBackgroundServices);
      console.log(`${signal} received. Shutting down...`);

      try {
        if (server) {
          await new Promise((resolve, reject) => {
            server.close((error) => {
              if (error) reject(error);
              else resolve();
            });
          });
        }
        if (publisherTimer) {
          clearInterval(publisherTimer);
        }
        if (analyticsWorker) {
          await analyticsWorker.close();
        }

        console.log("Application shut down successfully");
        process.exit(0);
      } catch (error) {
        console.error("Shutdown failed:", error.message);
        process.exit(1);
      }
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
