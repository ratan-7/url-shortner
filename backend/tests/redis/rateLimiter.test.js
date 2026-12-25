import "../setup.js";

import { test, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";

import {
  redisClient,
  connectRedis,
} from "../../src/infrastructure/redis/connection.js";

import {
  rateLimiter,
  loginLimiter,
  registerLimiter,
} from "../../src/middleware/rateLimiter.js";

const createTestIp = () => {
  const bytes = randomBytes(8).toString("hex");
  return `2001:db8::${bytes.match(/.{4}/g).join(":")}`;
};

const ipA = createTestIp();
const ipB = createTestIp();

const executeLimiter = async (limiter, ip) => {
  const req = { ip };

  let statusCode = null;
  let body = null;
  let allowed = false;

  const res = {
    status(code) {
      statusCode = code;
      return this;
    },

    json(data) {
      body = data;
      return this;
    },
  };

  const next = () => {
    allowed = true;
  };

  await limiter(req, res, next);

  return { allowed, statusCode, body };
};

const cleanup = async () => {
  const keys = [];

  for await (const batch of redisClient.scanIterator({
    MATCH: "rate-limit:*",
    COUNT: 100,
  })) {
    for (const key of batch) {
      if (key.includes(`:${ipA}:window:`) || key.includes(`:${ipB}:window:`)) {
        keys.push(key);
      }
    }
  }

  if (keys.length > 0) {
    await redisClient.del(keys);
  }
};

before(async () => {
  await connectRedis();
});

beforeEach(async () => {
  await cleanup();
});

after(async () => {
  if (redisClient.isOpen) {
    try {
      await cleanup();
      console.log("Test rate limit keys cleaned");
    } finally {
      await redisClient.quit();
    }
  }
});

test("Login allows 10 requests and blocks the 11th", async () => {
  for (let i = 0; i < 10; i++) {
    const result = await executeLimiter(loginLimiter, ipA);
    assert.equal(result.allowed, true);
  }

  const blocked = await executeLimiter(loginLimiter, ipA);

  assert.equal(blocked.allowed, false);
  assert.equal(blocked.statusCode, 429);
  assert.equal(blocked.body.success, false);
});

test("Different IP addresses have independent limits", async () => {
  for (let i = 0; i < 10; i++) {
    const result = await executeLimiter(loginLimiter, ipA);
    assert.equal(result.allowed, true);
  }

  const blocked = await executeLimiter(loginLimiter, ipA);

  assert.equal(blocked.statusCode, 429);

  const otherUser = await executeLimiter(loginLimiter, ipB);

  assert.equal(otherUser.allowed, true);

  console.log("IP A blocked");
  console.log("IP B allowed");
});

test("Registration blocks the 6th request", async () => {
  for (let i = 0; i < 5; i++) {
    const result = await executeLimiter(registerLimiter, ipA);
    assert.equal(result.allowed, true);
  }

  const blocked = await executeLimiter(registerLimiter, ipA);

  assert.equal(blocked.statusCode, 429);
});

test("Login and registration have independent limits", async () => {
  for (let i = 0; i < 10; i++) {
    const result = await executeLimiter(loginLimiter, ipA);
    assert.equal(result.allowed, true);
  }

  const login = await executeLimiter(loginLimiter, ipA);
  const register = await executeLimiter(registerLimiter, ipA);

  assert.equal(login.statusCode, 429);
  assert.equal(register.allowed, true);
});

test("Redirect blocks the 101st request", async () => {
  for (let i = 0; i < 100; i++) {
    const result = await executeLimiter(rateLimiter, ipA);
    assert.equal(result.allowed, true);
  }

  const blocked = await executeLimiter(rateLimiter, ipA);

  assert.equal(blocked.statusCode, 429);
});

test("Concurrent login requests respect the limit", async () => {
  const requests = Array.from({ length: 50 }, () =>
    executeLimiter(loginLimiter, ipA),
  );

  const results = await Promise.all(requests);

  const allowed = results.filter((result) => result.allowed);
  const blocked = results.filter((result) => result.statusCode === 429);

  console.log("Total requests:", results.length);
  console.log("Allowed:", allowed.length);
  console.log("Blocked:", blocked.length);

  assert.equal(allowed.length, 10);
  assert.equal(blocked.length, 40);
});
