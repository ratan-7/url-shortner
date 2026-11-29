import URL from "../urls/url.model.js";
import ClickEvent from "./clickEvent.model.js";

const recordClick = async ({ urlId, referer, userAgent }) => {
  await URL.findByIdAndUpdate(urlId, {
    $inc: { clickCount: 1 },
  });

  await ClickEvent.create({
    urlId,
    referer: referer || null,
    userAgent: userAgent || null,
  });
};

const getUrlAnalytics = async (urlId) => {
  const url = await URL.findById(urlId).select(
    "originalUrl shortCode clickCount createdAt",
  );

  if (!url) {
    throw new Error("URL not found");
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
