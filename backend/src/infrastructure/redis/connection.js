import { createClient } from "redis";
import { env } from "../../config/env.js";

const redisClient = createClient({
  url: env.REDIS_URL,
  socket: {
    reconnectStrategy: false,
  },
});

// Required error listener. Logging server.js handle karega.
redisClient.on("error", () => {});

redisClient.on("ready", () => {
  console.log("Redis Connected Successfully");
});

const connectRedis = async () => {
  await redisClient.connect();
};

export { redisClient, connectRedis };
