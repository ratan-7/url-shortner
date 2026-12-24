import mongoose from "mongoose";
import app from "./app.js";
import connectDB from "./infrastructure/database/connection.js";
import {
  connectRedis,
  redisClient,
} from "./infrastructure/redis/connection.js";
import { env } from "./config/env.js";
import { startAnalyticsWorker } from "./infrastructure/queue/analytics.worker.js";
import { closeAnalyticsQueue } from "./infrastructure/queue/analytics.queue.js";
import {
  startOutboxPublisher,
  stopOutboxPublisher,
} from "./infrastructure/queue/outbox.publisher.js";

const SHUTDOWN_TIMEOUT = 30000;

const startServer = async () => {
  let analyticsWorker = null;
  let server = null;
  let publisherTimer = null;
  let isShuttingDown = false;

  try {
    await connectDB();

    const startBackgroundServices = () => {
      if (isShuttingDown) return;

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
      if (!isShuttingDown) {
        console.error("Redis connection failed:", error.message);
      }
    });

    server = app.listen(env.PORT, () => {
      console.log(`Server running on port ${env.PORT}`);
    });

    const shutdown = async (signal) => {
      if (isShuttingDown) return;

      isShuttingDown = true;

      console.log(`${signal} received. Shutting down...`);

      redisClient.off("ready", startBackgroundServices);

      const forceShutdownTimer = setTimeout(() => {
        console.error("Shutdown timeout reached. Forcing exit.");
        process.exit(1);
      }, SHUTDOWN_TIMEOUT);

      const errors = [];

      const cleanup = async (name, action) => {
        try {
          await action();
        } catch (error) {
          errors.push(error);
          console.error(`${name} shutdown failed:`, error.message);
        }
      };

      await Promise.all([
        cleanup("HTTP server", async () => {
          if (!server) return;

          await new Promise((resolve, reject) => {
            server.close((error) => {
              if (error) reject(error);
              else resolve();
            });
          });

          console.log("HTTP server closed");
        }),

        cleanup("Outbox publisher", async () => {
          await stopOutboxPublisher();
          publisherTimer = null;
        }),
      ]);

      await cleanup("Analytics worker", async () => {
        if (!analyticsWorker) return;

        await analyticsWorker.close();
        analyticsWorker = null;

        console.log("Analytics worker closed");
      });

      await cleanup("Analytics queue", closeAnalyticsQueue);

      await cleanup("Redis", async () => {
        if (!redisClient.isOpen) return;

        if (redisClient.isReady) {
          await redisClient.close();
        } else {
          redisClient.destroy();
        }

        console.log("Redis client stopped");
      });

      await cleanup("MongoDB", async () => {
        await mongoose.disconnect();
        console.log("MongoDB disconnected");
      });

      if (errors.length > 0) {
        console.error("Application shutdown completed with errors");
        process.exitCode = 1;
      } else {
        console.log("Application shut down successfully");
        process.exitCode = 0;
      }

      forceShutdownTimer.unref();
    };

    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
  } catch (error) {
    console.error("Application startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
