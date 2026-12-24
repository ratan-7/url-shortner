import crypto from "node:crypto";
import URL from "../urls/url.model.js";
import {
  getCache,
  setCache,
} from "../../infrastructure/redis/cache.service.js";
import {
  acquireLock,
  releaseLock,
} from "../../infrastructure/redis/lock.service.js";
import { redisClient } from "../../infrastructure/redis/connection.js";

const findUrlInMongoDB = async (shortCode) => {
  const url = await URL.findOne({
    shortCode,
    isActive: true,
  });

  if (!url) {
    throw new Error("Short URL not found");
  }

  if (url.expiresAt && url.expiresAt <= new Date()) {
    throw new Error("Short URL has expired");
  }

  return {
    originalUrl: url.originalUrl,
    urlId: url._id.toString(),
  };
};

const findOriginalUrl = async (shortCode) => {
  if (!redisClient.isReady) {
    console.log("Redis unavailable. Using MongoDB fallback.");
    return await findUrlInMongoDB(shortCode);
  }

  const cacheKey = `url:${shortCode}`;
  const cachedUrl = await getCache(cacheKey);

  if (cachedUrl) {
    if (!cachedUrl.isActive) {
      throw new Error("Short URL not found");
    }

    if (cachedUrl.expiresAt && new Date(cachedUrl.expiresAt) <= new Date()) {
      throw new Error("Short URL has expired");
    }

    return {
      originalUrl: cachedUrl.originalUrl,
      urlId: cachedUrl.urlId,
    };
  }

  const lockKey = `lock:${cacheKey}`;
  const lockToken = crypto.randomUUID();
  const lockAcquired = await acquireLock(lockKey, lockToken, 5000);
  console.log("Lock acquired:", lockAcquired);

  if (!lockAcquired) {
    if (!redisClient.isReady) {
      return await findUrlInMongoDB(shortCode);
    }
    const retryDelays = [100, 200, 400, 800];
    for (const delay of retryDelays) {
      await new Promise((resolve) => setTimeout(resolve, delay));
      const retryCache = await getCache(cacheKey);

      if (retryCache) {
        if (!retryCache.isActive) {
          throw new Error("Short URL not found");
        }

        if (
          retryCache.expiresAt &&
          new Date(retryCache.expiresAt) <= new Date()
        ) {
          throw new Error("Short URL has expired");
        }

        return {
          originalUrl: retryCache.originalUrl,
          urlId: retryCache.urlId,
        };
      }
    }
    if (!redisClient.isReady) {
      return await findUrlInMongoDB(shortCode);
    }
    throw new Error("Please retry your request");
  }

  try {
    const url = await URL.findOne({
      shortCode,
      isActive: true,
    });
    if (!url) {
      throw new Error("Short URL not found");
    }

    if (url.expiresAt && url.expiresAt <= new Date()) {
      throw new Error("Short URL has expired");
    }

    const cacheData = {
      originalUrl: url.originalUrl,
      urlId: url._id.toString(),
      isActive: url.isActive,
      expiresAt: url.expiresAt,
    };

    let ttl = 300;

    if (url.expiresAt) {
      const remainingSeconds = Math.floor(
        (url.expiresAt.getTime() - Date.now()) / 1000,
      );

      ttl = Math.min(ttl, remainingSeconds);
    }

    if (ttl > 0) {
      await setCache(cacheKey, cacheData, ttl);
    }

    return {
      originalUrl: url.originalUrl,
      urlId: url._id.toString(),
    };
  } finally {
    await releaseLock(lockKey, lockToken);
    console.log("Lock released");
  }
};

export { findOriginalUrl };
