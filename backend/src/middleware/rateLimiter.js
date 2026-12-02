import { redisClient } from "../infrastructure/redis/connection.js";

const rateLimiter = async (req, res, next) => {
  try {
    const ip = req.ip;
    const key = `rate-limit:${ip}`;

    const script = `
  local current = redis.call("INCR", KEYS[1])

  if current == 1 then
    redis.call("EXPIRE", KEYS[1], ARGV[1])
  end

  return current
`;
    const requestCount = await redisClient.eval(script, {
      keys: [key],
      arguments: ["60"],
    });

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
