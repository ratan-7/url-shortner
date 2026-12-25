import "../setup.js";

import { test, mock, after } from "node:test";
import assert from "node:assert/strict";
import { createHmac, randomBytes } from "node:crypto";

const testSecret = randomBytes(32).toString("hex");

mock.module("../../src/config/env.js", {
  exports: {
    env: Object.freeze({
      NODE_ENV: "production",
      PROXY_SECRET: testSecret,
    }),
  },
});

const { getClientIp } = await import("../../src/utils/getClientIp.js");

const createRequest = ({
  ip = "192.0.2.10",
  method = "POST",
  path = "/api/v1/auth/login",
  timestamp = String(Date.now()),
  secret = testSecret,
} = {}) => {
  const message = [method, path, ip, timestamp].join("\n");

  const signature = createHmac("sha256", secret).update(message).digest("hex");

  const headers = new Map([
    ["x-proxy-client-ip", ip],
    ["x-proxy-timestamp", timestamp],
    ["x-proxy-signature", signature],
  ]);

  const req = {
    method,
    originalUrl: path,
    ip: "127.0.0.1",
    get: (name) => headers.get(name),
  };

  return { req, headers };
};

after(() => {
  mock.restoreAll();
});

test("Valid IPv4 signature is accepted", () => {
  const { req } = createRequest();

  assert.equal(getClientIp(req), "192.0.2.10");
});

test("Valid IPv6 signature is accepted", () => {
  const { req } = createRequest({
    ip: "2001:db8::1",
  });

  assert.equal(getClientIp(req), "2001:db8::1");
});

test("Missing signature is rejected", () => {
  const { req, headers } = createRequest();

  headers.delete("x-proxy-signature");

  assert.equal(getClientIp(req), null);
});

test("Malformed signature is rejected", () => {
  const { req, headers } = createRequest();

  headers.set("x-proxy-signature", "invalid-signature");

  assert.equal(getClientIp(req), null);
});

test("Signature with incorrect secret is rejected", () => {
  const { req } = createRequest({
    secret: randomBytes(32).toString("hex"),
  });

  assert.equal(getClientIp(req), null);
});

test("Modified client IP is rejected", () => {
  const { req, headers } = createRequest();

  headers.set("x-proxy-client-ip", "192.0.2.20");

  assert.equal(getClientIp(req), null);
});

test("Expired timestamp is rejected", () => {
  const { req } = createRequest({
    timestamp: String(Date.now() - 60000),
  });

  assert.equal(getClientIp(req), null);
});

test("Future timestamp beyond allowed limit is rejected", () => {
  const { req } = createRequest({
    timestamp: String(Date.now() + 60000),
  });

  assert.equal(getClientIp(req), null);
});

test("Invalid timestamp format is rejected", () => {
  const { req } = createRequest({
    timestamp: "invalid-time",
  });

  assert.equal(getClientIp(req), null);
});

test("Modified HTTP method is rejected", () => {
  const { req } = createRequest();

  req.method = "GET";

  assert.equal(getClientIp(req), null);
});

test("Modified request path is rejected", () => {
  const { req } = createRequest();

  req.originalUrl = "/api/v1/auth/register";

  assert.equal(getClientIp(req), null);
});

test("Invalid IP address is rejected", () => {
  const { req } = createRequest({
    ip: "999.999.999.999",
  });

  assert.equal(getClientIp(req), null);
});
