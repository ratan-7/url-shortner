import { redisClient } from "../infrastructure/redis/connection.js";
import { getClientIp } from "../utils/getClientIp.js";

const createRateLimiter = ({
  prefix,
  limit,
  windowSize,
  failOpen = false,
  requireSignedIp = false,
}) => {
  return async (req, res, next) => {
    try {
      if (!redisClient.isReady) {
        throw new Error("Redis unavailable");
      }

      if (requireSignedIp) {
        const verifiedIp = getClientIp(req);

        console.log("Proxy verification:", {
          prefix,
          hasClientIp: Boolean(req.get("x-proxy-client-ip")),
          hasTimestamp: Boolean(req.get("x-proxy-timestamp")),
          hasSignature: Boolean(req.get("x-proxy-signature")),
          verified: Boolean(verifiedIp),
        });
      }

      const ip = req.ip;
      const now = Math.floor(Date.now() / 1000);
      const windowId = Math.floor(now / windowSize);

      const currentKey = `rate-limit:${prefix}:${ip}:window:${windowId}`;

      const previousKey = `rate-limit:${prefix}:${ip}:window:${windowId - 1}`;

      const elapsed = now % windowSize;

      const script = `
        local current = tonumber(redis.call("GET", KEYS[1]) or 0)
        local previous = tonumber(redis.call("GET", KEYS[2]) or 0)

        local elapsed = tonumber(ARGV[1])
        local windowSize = tonumber(ARGV[2])
        local limit = tonumber(ARGV[3])

        local previousWeight = (windowSize - elapsed) / windowSize
        local estimated = (previous * previousWeight) + current

        if estimated + 1 > limit then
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
        arguments: [String(elapsed), String(windowSize), String(limit)],
      });

      const [allowed] = result;

      if (allowed === 0) {
        return res.status(429).json({
          success: false,
          message: "Too many requests. Please try again later",
        });
      }
    } catch (error) {
      console.error("Rate limiter failed:", error.message);

      if (!failOpen) {
        return res.status(503).json({
          success: false,
          message: "Service temporarily unavailable",
        });
      }
    }

    return next();
  };
};

const rateLimiter = createRateLimiter({
  prefix: "redirect",
  limit: 100,
  windowSize: 60,
  failOpen: true,
});

const loginLimiter = createRateLimiter({
  prefix: "login",
  limit: 10,
  windowSize: 60,
  requireSignedIp: true,
});

const registerLimiter = createRateLimiter({
  prefix: "register",
  limit: 5,
  windowSize: 900,
  requireSignedIp: true,
});

export { rateLimiter, loginLimiter, registerLimiter };
