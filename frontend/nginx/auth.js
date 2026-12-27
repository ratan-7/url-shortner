import crypto from "crypto";

function getTimestamp() {
  return Date.now().toString();
}

function createSignature(r) {
  const secret = process.env.PROXY_SECRET;

  if (!secret) {
    r.error("PROXY_SECRET is missing");
    return "";
  }

  const pathname = r.variables.request_uri
    .split("?")[0]
    .replace(/\/+$/, "")
    .toLowerCase();

  const protectedPaths = [
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/google",
  ];

  if (r.method !== "POST" || !protectedPaths.includes(pathname)) {
    return "";
  }

  const clientIp = r.remoteAddress;
  const timestamp = r.variables.auth_timestamp;

  const message = [r.method, pathname, clientIp, timestamp].join("\n");

  return crypto.createHmac("sha256", secret).update(message).digest("hex");
}

export default {
  getTimestamp,
  createSignature,
};
