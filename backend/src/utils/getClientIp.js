import { createHmac, timingSafeEqual } from "node:crypto";
import { isIP } from "node:net";
import { env } from "../config/env.js";

const MAX_SIGNATURE_AGE = 30 * 1000;

const getClientIp = (req) => {
  if (env.NODE_ENV !== "production") {
    return req.ip;
  }

  const clientIp = req.get("x-proxy-client-ip");
  const timestamp = req.get("x-proxy-timestamp");
  const signature = req.get("x-proxy-signature");

  if (!env.PROXY_SECRET) {
    return null;
  }

  if (!clientIp || !timestamp || !signature) {
    return null;
  }

  if (!isIP(clientIp)) {
    return null;
  }

  if (!/^\d{13}$/.test(timestamp)) {
    return null;
  }

  if (!/^[a-f0-9]{64}$/.test(signature)) {
    return null;
  }

  const age = Math.abs(Date.now() - Number(timestamp));

  if (age > MAX_SIGNATURE_AGE) {
    return null;
  }

  const pathname = req.originalUrl
    .split("?")[0]
    .replace(/\/+$/, "")
    .toLowerCase();

  const message = [req.method, pathname, clientIp, timestamp].join("\n");

  const expectedSignature = createHmac("sha256", env.PROXY_SECRET)
    .update(message)
    .digest();

  const receivedSignature = Buffer.from(signature, "hex");

  if (!timingSafeEqual(expectedSignature, receivedSignature)) {
    return null;
  }

  return clientIp;
};

export { getClientIp };
