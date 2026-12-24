import "../setup.js";

import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as delay } from "node:timers/promises";

import {
  redisClient,
  connectRedis,
} from "../../src/infrastructure/redis/connection.js";

import {
  setCache,
  getCache,
  deleteCache,
} from "../../src/infrastructure/redis/cache.service.js";

test("Redis cache integration", async (t) => {
  const prefix = `test:cache:${randomUUID()}`;
  const keys = new Set();

  const createKey = () => {
    const key = `${prefix}:${randomUUID()}`;
    keys.add(key);
    return key;
  };

  try {
    await connectRedis();

    await t.test("Redis connection is ready", async () => {
      assert.equal(redisClient.isReady, true);

      const response = await redisClient.ping();

      assert.equal(response, "PONG");
    });

    await t.test("Cache stores and retrieves data", async () => {
      const key = createKey();
      const value = "https://example.com";

      const stored = await setCache(key, value);

      assert.equal(stored, true);

      const cached = await getCache(key);

      assert.equal(cached, value);
    });

    await t.test("Cache miss returns null", async () => {
      const key = createKey();

      const cached = await getCache(key);

      assert.equal(cached, null);
    });

    await t.test("Cache preserves JSON objects", async () => {
      const key = createKey();

      const value = {
        originalUrl: "https://example.com",
        shortCode: "abc123",
        clickCount: 15,
        isActive: true,
        expiresAt: null,
        metadata: {
          source: "integration-test",
        },
      };

      assert.equal(await setCache(key, value), true);

      const cached = await getCache(key);

      assert.deepEqual(cached, value);
    });

    await t.test("Default TTL is 3600 seconds", async () => {
      const key = createKey();

      assert.equal(await setCache(key, "default-ttl"), true);

      const ttl = await redisClient.ttl(key);

      assert.ok(ttl > 3590 && ttl <= 3600);
    });

    await t.test("Custom TTL is applied", async () => {
      const key = createKey();

      assert.equal(await setCache(key, "custom-ttl", 60), true);

      const ttl = await redisClient.ttl(key);

      assert.ok(ttl > 55 && ttl <= 60);
    });

    await t.test("Cache expires automatically", async () => {
      const key = createKey();

      assert.equal(await setCache(key, "temporary", 1), true);

      assert.equal(await getCache(key), "temporary");

      await delay(1200);

      assert.equal(await getCache(key), null);
      assert.equal(await redisClient.exists(key), 0);
    });

    await t.test("Cache deletion removes data", async () => {
      const key = createKey();

      assert.equal(await setCache(key, "delete-me"), true);

      assert.equal(await getCache(key), "delete-me");

      assert.equal(await deleteCache(key), true);

      assert.equal(await getCache(key), null);
      assert.equal(await redisClient.exists(key), 0);
    });

    await t.test("Cache overwrite updates existing value", async () => {
      const key = createKey();

      assert.equal(await setCache(key, "old-value"), true);

      assert.equal(await setCache(key, "new-value"), true);

      assert.equal(await getCache(key), "new-value");
    });

    await t.test("Cache preserves falsy values", async () => {
      for (const value of [false, 0, ""]) {
        const key = createKey();

        assert.equal(await setCache(key, value), true);

        assert.equal(await getCache(key), value);
      }
    });
  } finally {
    try {
      if (redisClient.isReady && keys.size > 0) {
        await redisClient.del([...keys]);
        console.log("Test cache keys cleaned");
      }
    } finally {
      if (redisClient.isOpen) {
        await redisClient.close();
        console.log("Redis disconnected");
      }
    }
  }
});
