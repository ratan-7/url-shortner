import { getUrlAnalytics } from "./analytics.service.js";

const getAnalytics = async (req, res) => {
  try {
    const { urlId } = req.params;
    const managementToken = req.get("X-Management-Token");
    const userId = managementToken ? null : req.user?.userId || null;

    if (!userId && !managementToken) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (!/^[a-fA-F0-9]{24}$/.test(urlId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid URL ID",
      });
    }

    if (!userId && !/^[a-f0-9]{64}$/.test(managementToken)) {
      return res.status(400).json({
        success: false,
        message: "Invalid management token format",
      });
    }

    const analytics = await getUrlAnalytics(urlId, {
      userId,
      managementToken,
    });

    return res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    const statusCode = error.statusCode || 500;

    return res.status(statusCode).json({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

export { getAnalytics };
