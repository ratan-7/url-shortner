import { findOriginalUrl } from "./redirect.service.js";
import { recordClick } from "../analytics/analytics.service.js";

const redirectUser = async (req, res) => {
  try {
    const { shortCode } = req.params;
    const { originalUrl, urlId } = await findOriginalUrl(shortCode);
    try {
      await recordClick({
        urlId,
        referer: req.get("referer"),
        userAgent: req.get("user-agent"),
      });
    } catch (analyticsError) {
      console.error("Analytics recording failed:", analyticsError.message);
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
