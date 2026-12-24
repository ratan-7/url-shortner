import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { createHmac, randomBytes } from "node:crypto";
import { env } from "./config/env.js";
import errorHandler from "./middleware/errorHandler.js";
import userRoutes from "./modules/users/user.routes.js";
import urlRoutes from "./modules/urls/url.routes.js";
import redirectRoutes from "./modules/redirects/redirect.routes.js";
import analyticsRoutes from "./modules/analytics/analytics.routes.js";
import healthRoutes from "./modules/health/health.routes.js";
import csrfProtection from "./middleware/csrfProtection.js";

const app = express();

app.set("trust proxy", "loopback");

const diagnosticKey = randomBytes(32);

const maskIP = (ip) =>
  createHmac("sha256", diagnosticKey)
    .update(ip || "unknown")
    .digest("hex")
    .slice(0, 12);

app.use((req, res, next) => {
  if (
    env.NODE_ENV === "production" &&
    req.method === "GET" &&
    req.path === "/api/v1/auth/session" &&
    req.query.proxyCheck === "1"
  ) {
    const forwarded = (req.get("x-forwarded-for") || "")
      .split(",")
      .map((ip) => ip.trim())
      .filter(Boolean);

    console.log("Proxy diagnostic:", {
      expressIP: maskIP(req.ip),
      socketIP: maskIP(req.socket.remoteAddress),
      forwardedIPs: forwarded.map(maskIP),
      trustedIPs: req.ips.map(maskIP),
    });
  }

  next();
});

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
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE"],
    allowedHeaders: ["Content-Type", "Authorization", "X-Management-Token"],
  }),
);

app.use(cookieParser());
app.use("/api/v1", csrfProtection);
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

app.use(errorHandler);

export default app;
