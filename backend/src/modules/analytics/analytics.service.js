import crypto from "node:crypto";
import mongoose from "mongoose";
import URL from "../urls/url.model.js";
import ClickEvent from "./clickEvent.model.js";

const recordClick = async ({ eventId, urlId, referer, userAgent }) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const result = await ClickEvent.updateOne(
        { eventId },
        {
          $setOnInsert: {
            urlId,
            referer: referer || null,
            userAgent: userAgent || null,
          },
        },
        {
          upsert: true,
          session,
        },
      );

      if (result.upsertedCount === 1) {
        await URL.findByIdAndUpdate(
          urlId,
          {
            $inc: { clickCount: 1 },
          },
          { session },
        );
      }
    });
  } finally {
    await session.endSession();
  }
};

const getUrlAnalytics = async (
  urlId,
  { userId = null, managementToken = null } = {},
) => {
  const filter = { _id: urlId };

  if (userId) {
    filter.ownerType = "user";
    filter.userId = userId;
  } else if (managementToken) {
    filter.ownerType = "guest";
    filter.managementTokenHash = crypto
      .createHash("sha256")
      .update(managementToken)
      .digest("hex");
  } else {
    const error = new Error("Authentication required");
    error.statusCode = 401;
    throw error;
  }

  const url = await URL.findOne(filter).select(
    "originalUrl shortCode clickCount createdAt",
  );

  if (!url) {
    const error = new Error("URL not found");
    error.statusCode = 404;
    throw error;
  }

  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  const clicksLast7Days = await ClickEvent.aggregate([
    {
      $match: {
        urlId: url._id,
        clickedAt: { $gte: sevenDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$clickedAt",
          },
        },
        clicks: { $sum: 1 },
      },
    },
    {
      $sort: { _id: 1 },
    },
  ]);

  const recentClicks = await ClickEvent.find({
    urlId: url._id,
  })
    .sort({ clickedAt: -1 })
    .limit(20)
    .select("clickedAt referer userAgent");

  return {
    url: {
      originalUrl: url.originalUrl,
      shortCode: url.shortCode,
      totalClicks: url.clickCount,
      createdAt: url.createdAt,
    },
    clicksLast7Days,
    recentClicks,
  };
};

export { recordClick, getUrlAnalytics };
