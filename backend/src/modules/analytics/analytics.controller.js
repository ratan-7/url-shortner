import { getUrlAnalytics } from "./analytics.service.js";

const getAnalytics = async (req, res) => {
  try {
    const { urlId } = req.params;

    const analytics = await getUrlAnalytics(urlId);

    return res.status(200).json({
      success: true,
      data: analytics,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export { getAnalytics };
