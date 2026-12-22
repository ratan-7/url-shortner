import { env } from "../config/env.js";

const csrfProtection = (req, res, next) => {
  const safeMethods = ["GET", "HEAD", "OPTIONS"];

  if (safeMethods.includes(req.method)) {
    return next();
  }

  const origin = req.get("Origin");

  if (!origin || origin !== env.FRONTEND_URL) {
    return res.status(403).json({
      success: false,
      message: "Request origin not allowed",
    });
  }

  return next();
};

export default csrfProtection;
