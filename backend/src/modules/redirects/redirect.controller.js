import { findOriginalUrl } from "./redirect.service.js";
import { addAnalyticsJob } from "../../infrastructure/queue/analytics.producer.js";
import { randomUUID } from "crypto";

const redirectUser = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const { originalUrl, urlId } = await findOriginalUrl(shortCode);
    try {
      const eventId = randomUUID();
      await addAnalyticsJob({
        eventId,
        urlId,
        referer: req.get("referer"),
        userAgent: req.get("user-agent"),
      });
    } catch (analyticsError) {
      console.error("Analytics job failed:", analyticsError.message);
    }
    return res.redirect(302, originalUrl);
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export { redirectUser };
