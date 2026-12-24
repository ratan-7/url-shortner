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
  acquireLock,
  releaseLock,
} from "../../src/infrastructure/redis/lock.service.js";

test("Redis distributed lock integration", async (t) => {
  const keys = new Set();

  const createKey = () => {
    const key = `test:lock:${randomUUID()}`;
    keys.add(key);
    return key;
  };

  try {
    await connectRedis();

    await t.test("Lock acquisition succeeds", async () => {
      const key = createKey();
      const token = randomUUID();

      const acquired = await acquireLock(key, token);

      assert.equal(acquired, true);
      assert.equal(await redisClient.get(key), token);
    });

    await t.test("Duplicate lock acquisition is rejected", async () => {
      const key = createKey();
      const tokenA = randomUUID();
      const tokenB = randomUUID();

      assert.equal(await acquireLock(key, tokenA), true);
      assert.equal(await acquireLock(key, tokenB), false);

      assert.equal(await redisClient.get(key), tokenA);
    });

    await t.test("Wrong token cannot release lock", async () => {
      const key = createKey();
      const tokenA = randomUUID();
      const tokenB = randomUUID();

      assert.equal(await acquireLock(key, tokenA), true);

      assert.equal(await releaseLock(key, tokenB), false);

      assert.equal(await redisClient.get(key), tokenA);
    });

    await t.test("Correct owner can release lock", async () => {
      const key = createKey();
      const token = randomUUID();

      assert.equal(await acquireLock(key, token), true);

      assert.equal(await releaseLock(key, token), true);

      assert.equal(await redisClient.exists(key), 0);
    });

    await t.test("Non-existing lock cannot be released", async () => {
      const key = createKey();

      assert.equal(await releaseLock(key, randomUUID()), false);
    });

    await t.test("Default lock TTL is 5000 milliseconds", async () => {
      const key = createKey();
      const token = randomUUID();

      assert.equal(await acquireLock(key, token), true);

      const ttl = await redisClient.pTTL(key);

      assert.ok(ttl > 4000 && ttl <= 5000);
    });

    await t.test("Lock expires automatically", async () => {
      const key = createKey();
      const tokenA = randomUUID();
      const tokenB = randomUUID();

      assert.equal(await acquireLock(key, tokenA, 500), true);

      assert.equal(await acquireLock(key, tokenB), false);

      await delay(700);

      assert.equal(await redisClient.exists(key), 0);

      assert.equal(await acquireLock(key, tokenB), true);

      assert.equal(await redisClient.get(key), tokenB);
    });

    await t.test("Concurrent requests acquire only one lock", async () => {
      const key = createKey();

      const tokens = Array.from({ length: 100 }, () => randomUUID());

      const results = await Promise.all(
        tokens.map((token) => acquireLock(key, token, 10000)),
      );

      const successful = results.filter((result) => result === true).length;

      const rejected = results.filter((result) => result === false).length;

      console.log("Total requests:", results.length);
      console.log("Successful acquisitions:", successful);
      console.log("Rejected acquisitions:", rejected);

      assert.equal(successful, 1);
      assert.equal(rejected, 99);

      const winnerIndex = results.indexOf(true);
      const winnerToken = tokens[winnerIndex];

      assert.equal(await redisClient.get(key), winnerToken);

      assert.equal(await releaseLock(key, winnerToken), true);
    });

    await t.test("Expired owner cannot release new owner's lock", async () => {
      const key = createKey();
      const tokenA = randomUUID();
      const tokenB = randomUUID();

      assert.equal(await acquireLock(key, tokenA, 500), true);

      console.log("Server A acquired lock");

      await delay(700);

      assert.equal(await redisClient.exists(key), 0);

      console.log("Server A lock expired");

      assert.equal(await acquireLock(key, tokenB), true);

      console.log("Server B acquired lock");

      assert.equal(await releaseLock(key, tokenA), false);

      assert.equal(await redisClient.get(key), tokenB);

      console.log("Server B ownership preserved");

      assert.equal(await releaseLock(key, tokenB), true);

      assert.equal(await redisClient.exists(key), 0);
    });
  } finally {
    try {
      if (redisClient.isReady && keys.size > 0) {
        await redisClient.del([...keys]);

        console.log("Test lock keys cleaned");
      }
    } finally {
      if (redisClient.isOpen) {
        await redisClient.close();

        console.log("Redis disconnected");
      }
    }
  }
});
