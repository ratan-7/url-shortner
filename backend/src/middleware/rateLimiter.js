import { redisClient } from "../infrastructure/redis/connection.js";

const rateLimiter = async (req, res, next) => {
  try {
    const ip = req.ip;
    const now = Math.floor(Date.now() / 1000);
    const windowId = Math.floor(now / 60);

    const currentKey = `rate-limit:${ip}:window:${windowId}`;
    const previousKey = `rate-limit:${ip}:window:${windowId - 1}`;

    const elapsed = now % 60;

    const script = `
      local current = tonumber(redis.call("GET", KEYS[1]) or 0)
      local previous = tonumber(redis.call("GET", KEYS[2]) or 0)

      local elapsed = tonumber(ARGV[1])
      local windowSize = tonumber(ARGV[2])
      local limit = tonumber(ARGV[3])

      local previousWeight = (windowSize - elapsed) / windowSize
      local estimated = (previous * previousWeight) + current

      if estimated >= limit then
        return {0, estimated}
      end

      local newCount = redis.call("INCR", KEYS[1])

      if newCount == 1 then
        redis.call("EXPIRE", KEYS[1], windowSize * 2)
      end

      return {1, estimated + 1}
    `;

    const result = await redisClient.eval(script, {
      keys: [currentKey, previousKey],
      arguments: [String(elapsed), "60", "100"],
    });

    const [allowed] = result;
    if (allowed === 0) {
      return res.status(429).json({
        status: false,
        message: "Too many requests. Please try again later",
      });
    }
    next();
  } catch (error) {
    console.error("Rate Limiter failed:", error.message);
    next();
  }
};

export { rateLimiter };
