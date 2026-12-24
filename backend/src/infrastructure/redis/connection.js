import { createClient } from "redis";
import { env } from "../../config/env.js";

const redisClient = createClient({
  url: env.REDIS_URL,
  disableOfflineQueue: true,
  socket: {
    connectTimeout: 5000,

    reconnectStrategy:
      env.NODE_ENV === "test"
        ? false
        : (retries) => {
            const delay = Math.min(500 * 2 ** Math.min(retries, 5), 10000);

            const jitter = Math.floor(Math.random() * 500);

            return delay + jitter;
          },
  },
});

redisClient.on("error", (error) => {
  console.error("Redis connection error:", error.message);
});

redisClient.on("ready", () => {
  console.log("Redis connected successfully");
});

redisClient.on("reconnecting", () => {
  console.log("Redis reconnecting...");
});

redisClient.on("end", () => {
  console.log("Redis connection closed");
});

const connectRedis = async () => {
  if (redisClient.isOpen) return;

  await redisClient.connect();
};

export { redisClient, connectRedis };
