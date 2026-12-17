import crypto from "node:crypto";
import URL from "./url.model.js";
import { env } from "../../config/env.js";
import { deleteCache } from "../../infrastructure/redis/cache.service.js";

const generateShortCode = () => {
  return crypto.randomBytes(5).toString("base64url").slice(0, 7);
};

const generateManagementToken = () => {
  return crypto.randomBytes(32).toString("hex");
};

const hashToken = (token) => {
  return crypto.createHash("sha256").update(token).digest("hex");
};

const validateOriginalUrl = (originalUrl) => {
  try {
    const parsedUrl = new globalThis.URL(originalUrl);

    if (!["http:", "https:"].includes(parsedUrl.protocol)) {
      throw new Error("Only HTTP and HTTPS URLs are allowed");
    }

    return parsedUrl.toString();
  } catch (error) {
    if (error.message === "Only HTTP and HTTPS URLs are allowed") {
      throw error;
    }

    throw new Error("Invalid URL");
  }
};

const validateCustomAlias = (alias) => {
  if (typeof alias !== "string") {
    throw new Error("Custom alias must be a string");
  }

  const normalizedAlias = alias.trim();

  if (!/^[a-zA-Z0-9_-]{3,30}$/.test(normalizedAlias)) {
    throw new Error(
      "Custom alias must be 3-30 characters and contain only letters, numbers, hyphens and underscores",
    );
  }

  const reservedAliases = ["api", "health"];

  if (reservedAliases.includes(normalizedAlias.toLowerCase())) {
    throw new Error("This custom alias is reserved");
  }

  return normalizedAlias;
};

const createShortUrl = async ({ originalUrl, userId = null, customAlias }) => {
  const validatedUrl = validateOriginalUrl(originalUrl);

  const ownerType = userId ? "user" : "guest";

  let validatedAlias = null;

  if (customAlias !== undefined) {
    if (!userId) {
      throw new Error("Custom aliases are only available for registered users");
    }

    validatedAlias = validateCustomAlias(customAlias);
  }

  const expiresAt = userId
    ? null
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

  let managementToken = null;

  if (!userId) {
    managementToken = generateManagementToken();
  }

  const managementTokenHash = managementToken
    ? hashToken(managementToken)
    : null;
  for (let attempt = 0; attempt < 5; attempt++) {
    const shortCode = validatedAlias ?? generateShortCode();

    try {
      const url = await URL.create({
        originalUrl: validatedUrl,
        shortCode,
        ownerType,
        userId,
        managementTokenHash,
        expiresAt,
      });

      return {
        id: url._id,
        originalUrl: url.originalUrl,
        shortCode: url.shortCode,
        shortUrl: `${env.BASE_URL}/${url.shortCode}`,
        ownerType: url.ownerType,
        expiresAt: url.expiresAt,
        createdAt: url.createdAt,
        ...(managementToken && { managementToken }),
      };
    } catch (error) {
      if (error.code === 11000) {
        if (validatedAlias !== null) {
          const conflictError = new Error("Custom alias already exists");
          conflictError.statusCode = 409;
          throw conflictError;
        }

        if (attempt < 4) {
          continue;
        }
      }

      throw error;
    }
  }

  throw new Error("Unable to generate a unique short code");
};

const getMyUrls = async (userId) => {
  const urls = await URL.find({
    userId,
    ownerType: "user",
  }).sort({ createdAt: -1 });

  return urls;
};

const getUrlById = async (urlId, userId) => {
  const url = await URL.findOne({
    _id: urlId,
    userId,
    ownerType: "user",
  });

  if (!url) {
    throw new Error("URL not found");
  }

  return url;
};

const deleteUrl = async (urlId, userId) => {
  const deletedUrl = await URL.findOneAndDelete({
    _id: urlId,
    userId,
    ownerType: "user",
  });

  if (!deletedUrl) {
    throw new Error("URL not found");
  }

  await deleteCache(`url:${deletedUrl.shortCode}`);
  return deletedUrl;
};

const deleteGuestUrl = async (urlId, managementToken) => {
  const managementTokenHash = hashToken(managementToken);

  const deletedUrl = await URL.findOneAndDelete({
    _id: urlId,
    ownerType: "guest",
    managementTokenHash,
  });

  if (!deletedUrl) {
    throw new Error("URL not found");
  }

  await deleteCache(`url:${deletedUrl.shortCode}`);

  return deletedUrl;
};

const updateUrlStatus = async (urlId, userId, isActive) => {
  const url = await URL.findOneAndUpdate(
    {
      _id: urlId,
      userId,
      ownerType: "user",
    },
    {
      $set: { isActive },
    },
    {
      new: true,
      runValidators: true,
    },
  );

  if (!url) {
    throw new Error("URL not found");
  }

  await deleteCache(`url:${url.shortCode}`);

  return url;
};

export {
  createShortUrl,
  getMyUrls,
  getUrlById,
  deleteUrl,
  updateUrlStatus,
  deleteGuestUrl,
};
