import express from "express";
import helmet from "helmet";
import cors from "cors";
import { env } from "./config/env.js ";
import userRoutes from "./modules/users/user.routes.js";
import urlRoutes from "./modules/urls/url.routes.js";
import redirectRoutes from "./modules/redirects/redirect.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";
import healthRoutes from "./modules/health/health.routes.js";

const app = express();

app.set("trust proxy", "loopback");

const isDevelopment = app.get("env") === "development";

app.use(
  helmet({
    strictTransportSecurity: !isDevelopment,
    contentSecurityPolicy: {
      directives: {
        "upgrade-insecure-requests": isDevelopment ? null : [],
      },
    },
  }),
);

app.use(
  cors({
    origin: [env.FRONTEND_URL],
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Management-Token"],
  }),
);

app.use(express.json({ limit: "10kb" }));

app.use("/health", healthRoutes);
app.use("/api/v1/auth", userRoutes);
app.use("/api/v1/urls", urlRoutes);
app.use("/", redirectRoutes);
app.use("/api/v1/analytics", analyticsRoutes);

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "URL Shortener API is running",
  });
});

app.use((err, req, res, next) => {
  if (res.headersSent) {
    return next(err);
  }

  if (err.type === "entity.too.large") {
    return res.status(413).json({
      success: false,
      message: "Request body exceeds the 10 KB limit",
    });
  }

  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON format",
    });
  }

  next(err);
});

export default app;
