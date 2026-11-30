import URL from "../urls/url.model.js";
import {
  getCache,
  setCache,
} from "../../infrastructure/redis/cache.service.js";

const findOriginalUrl = async (shortCode) => {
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
    urlId: url._id,
  };
};

export { findOriginalUrl };
