import { redisClient } from "./connection.js";

const acquireLock = async (key, token, ttl = 5000) => {
  try {
    if (!redisClient.isReady) return false;
    const result = await redisClient.set(key, token, {
      NX: true,
      PX: ttl,
    });

    return result == "OK";
  } catch (error) {
    console.log("Lock aquired failed:", error.message);
    return false;
  }
};

const releaseLock = async (key, token) => {
  try {
    if (!redisClient.isReady) return false;

    const script = `
      if redis.call("GET", KEYS[1]) == ARGV[1] then
        return redis.call("DEL", KEYS[1])
      else
        return 0
      end
    `;

    const result = await redisClient.eval(script, {
      keys: [key],
      arguments: [token],
    });

    return result === 1;
  } catch (error) {
    console.log("Lock release failed:", error.message);
    return false;
  }
};

export { acquireLock, releaseLock };
