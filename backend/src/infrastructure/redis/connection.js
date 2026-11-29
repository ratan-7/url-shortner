import { createClient } from "redis";
import { env } from "../../config/env.js";

const redisClient = createClient({
  url: env.REDIS_URL,
});

redisClient.on("error", (error) => {
  console.error("Redis Client Error:", error);
});

const connectRedis = async () => {
  try {
    await redisClient.connect();
    console.log("Redis Connected Successfully");
  } catch (error) {
    console.error("Redis Connection Failed:", error.message);
    throw error;
  }
};

export { redisClient, connectRedis };