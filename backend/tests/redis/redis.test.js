import "../setup.js";
import { redisClient, connectRedis } from "../../src/infrastructure/redis/connection.js";

const testRedis = async () => {
  try {
    await connectRedis();
    await redisClient.set("url:abc123", "https://youtube.com");
    console.log("Data stored successfully");
    const originalUrl = await redisClient.get("url:abc123");
    console.log("Retrieved URL:", originalUrl);
    await redisClient.expire("url:abc123", 60);
    console.log("Expiration set successfully");
    const remainingTime = await redisClient.ttl("url:abc123");
    console.log("Remaining TTL:", remainingTime);
    await redisClient.del("url:abc123");
    console.log("Data deleted successfully");
  } catch (error) {
    console.error("Redis Test Failed:", error.message);
  } finally {
    if (redisClient.isOpen) {
      await redisClient.quit();
    }
  }
};

testRedis();
