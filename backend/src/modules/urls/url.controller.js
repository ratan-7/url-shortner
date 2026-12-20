import {
  createShortUrl,
  getMyUrls,
  getUrlById,
  deleteUrl,
  updateUrlStatus,
  deleteGuestUrl,
} from "./url.service.js";

const createUrl = async (req, res) => {
  try {
    const { originalUrl, customAlias } = req.body ?? {};

    if (!originalUrl) {
      return res.status(400).json({
        success: false,
        message: "Original URL is required",
      });
    }

    if (typeof originalUrl !== "string") {
      return res.status(400).json({
        success: false,
        message: "URL must be a string",
      });
    }

    const result = await createShortUrl({
      originalUrl,
      userId: req.user?.userId || null,
      customAlias,
    });

    return res.status(201).json({
      success: true,
      message: "URL shortened successfully",
      data: result,
    });
  } catch (error) {
    return res.status(error.statusCode || 400).json({
      success: false,
      message: error.message || "Failed to shorten URL",
    });
  }
};

const getMyUrlsController = async (req, res) => {
  try {
    const userId = req.user.userId;

    const urls = await getMyUrls(userId);

    return res.status(200).json({
      success: true,
      count: urls.length,
      data: urls,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const getUrlDetails = async (req, res) => {
  try {
    const { urlId } = req.params;
    const userId = req.user.userId;

    const url = await getUrlById(urlId, userId);

    return res.status(200).json({
      success: true,
      data: url,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteUrlController = async (req, res) => {
  try {
    const { urlId } = req.params;
    const userId = req.user.userId;

    await deleteUrl(urlId, userId);

    return res.status(200).json({
      success: true,
      message: "URL deleted successfully",
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

const deleteGuestUrlController = async (req, res) => {
  try {
    const { urlId } = req.params;
    const managementToken = req.get("X-Management-Token");

    if (!managementToken) {
      return res.status(401).json({
        success: false,
        message: "Management token is required",
      });
    }

    if (!/^[a-f0-9]{64}$/.test(managementToken)) {
      return res.status(400).json({
        success: false,
        message: "Invalid management token format",
      });
    }

    if (!/^[a-fA-F0-9]{24}$/.test(urlId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid URL ID",
      });
    }

    await deleteGuestUrl(urlId, managementToken);

    return res.status(200).json({
      success: true,
      message: "URL deleted successfully",
    });
  } catch (error) {
    const statusCode = error.message === "URL not found" ? 404 : 500;

    return res.status(statusCode).json({
      success: false,
      message: statusCode === 404 ? "URL not found" : "Internal server error",
    });
  }
};

const updateUrlStatusController = async (req, res) => {
  try {
    const { urlId } = req.params;
    const { isActive } = req.body ?? {};
    const userId = req.user.userId;

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean",
      });
    }

    const url = await updateUrlStatus(urlId, userId, isActive);

    return res.status(200).json({
      success: true,
      message: "URL status updated successfully",
      data: url,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  createUrl,
  getMyUrlsController,
  getUrlDetails,
  deleteUrlController,
  updateUrlStatusController,
  deleteGuestUrlController,
};
