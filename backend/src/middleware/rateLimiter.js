import { redisClient } from "../infrastructure/redis/connection.js";

const rateLimiter = async (req, res, next) => {
  try {
    const ip = req.ip;
    const key = `rate-limit:${ip}`;
    const requestCount = await redisClient.incr(key);
    if (requestCount === 1) {
      await redisClient.expire(key, 60);
    }
    if (requestCount > 100) {
      return res.status(429).json({
        status: false,
        message: "Too many request . Please try again later",
      });
    }
    next();
  } catch (error) {
    console.error("Rate Limiter failed:", error.message);
    next();
  }
};

export { rateLimiter };
