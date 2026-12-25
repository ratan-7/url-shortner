import { ipAddress, next } from "@vercel/functions";

export const config = {
  matcher: ["/api/v1/auth/:path*"],
};

const encoder = new TextEncoder();

const createSignature = async (message, secret) => {
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    {
      name: "HMAC",
      hash: "SHA-256",
    },
    false,
    ["sign"],
  );

  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(message),
  );

  return Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
};

export default async function middleware(request) {
  const url = new URL(request.url);

  const protectedPaths = [
    "/api/v1/auth/login",
    "/api/v1/auth/register",
    "/api/v1/auth/google",
  ];

  const pathname = url.pathname.replace(/\/+$/, "").toLowerCase();

  if (request.method !== "POST" || !protectedPaths.includes(pathname)) {
    return next();
  }

  const secret = process.env.PROXY_SECRET;
  const clientIp = ipAddress(request);

  if (!secret || !clientIp) {
    return Response.json(
      {
        success: false,
        message: "Service temporarily unavailable",
      },
      { status: 503 },
    );
  }

  const timestamp = Date.now().toString();

  const message = [request.method, pathname, clientIp, timestamp].join("\n");

  const signature = await createSignature(message, secret);

  const headers = new Headers(request.headers);

  headers.set("x-proxy-client-ip", clientIp);
  headers.set("x-proxy-timestamp", timestamp);
  headers.set("x-proxy-signature", signature);

  return next({
    request: {
      headers,
    },
  });
}
