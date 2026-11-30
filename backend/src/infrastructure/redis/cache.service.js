import { redisClient } from "./connection.js";

const setCache = async (key, value, ttl = 3600) => {
  try {
    if (!redisClient.isReady) {
      return false;
    }

    await redisClient.set(key, JSON.stringify(value), { EX: ttl });

    return true;
  } catch (error) {
    console.error("Cache set failed:", error.message);
    return false;
  }
};

const getCache = async (key) => {
  try {
    if (!redisClient.isReady) return null;

    const data = await redisClient.get(key);

    if (!data) return null;
    return JSON.parse(data);
  } catch (error) {
    console.error("cache GET failed:", error.message);
    return null;
  }
};

const deleteCache = async (key) => {
  try {
    if (!redisClient.isReady) return false;

    await redisClient.del(key);
    return true;
  } catch (error) {
    console.error("Cache DELETE failed:", error.message);
    return false;
  }
};

export { setCache, getCache, deleteCache };
