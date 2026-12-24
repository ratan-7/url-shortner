import "../setup.js";
import { env } from "../../src/config/env.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";

import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";
import { retryFailedEvent } from "../../src/infrastructure/queue/outbox.retry.js";

const createEvent = async (status) => {
  const eventId = randomUUID();

  return OutboxEvent.create({
    eventId,
    eventType: "click",
    payload: {
      eventId,
      urlId: new mongoose.Types.ObjectId().toString(),
      userAgent: "manual-retry-test",
    },
    status,
    attempts: status === "failed" ? 5 : 1,
    lastError: status === "failed" ? "Simulated publishing failure" : null,
    nextAttemptAt: status === "failed" ? new Date(Date.now() + 60000) : null,
    leaseToken:
      status === "processing" || status === "failed" ? randomUUID() : null,
    processingAt:
      status === "processing" || status === "failed" ? new Date() : null,
    publishedAt: status === "published" ? new Date() : null,
  });
};

test("Outbox manual retry", async (t) => {
  const dbName = `outbox_test_${randomUUID().slice(0, 8)}`;

  try {
    await mongoose.connect(env.MONGODB_URI, { dbName });
    await OutboxEvent.init();

    console.log("Test database connected:", dbName);

    const mockAddAnalyticsJob = t.mock.fn(async () => {});

    t.mock.module("../../src/infrastructure/queue/analytics.producer.js", {
      exports: {
        addAnalyticsJob: mockAddAnalyticsJob,
      },
    });

    const { publishPendingEvents } =
      await import("../../src/infrastructure/queue/outbox.publisher.js");

    await t.test("Failed event can be retried and published", async () => {
      const event = await createEvent("failed");

      const result = await retryFailedEvent(event.eventId);

      assert.equal(result, true);

      const pending = await OutboxEvent.findById(event._id).lean();

      assert.equal(pending.status, "pending");
      assert.equal(pending.attempts, 0);
      assert.equal(pending.lastError, null);
      assert.equal(pending.leaseToken, null);
      assert.equal(pending.processingAt, null);
      assert.equal(pending.nextAttemptAt, null);
      assert.equal(pending.publishedAt, null);
      assert.deepEqual(pending.payload, event.payload);

      await publishPendingEvents();

      const published = await OutboxEvent.findById(event._id).lean();

      assert.equal(published.status, "published");
      assert.equal(published.attempts, 1);
      assert.equal(published.lastError, null);
      assert.equal(published.leaseToken, null);
      assert.equal(published.processingAt, null);
      assert.equal(published.nextAttemptAt, null);
      assert.ok(published.publishedAt instanceof Date);

      assert.equal(mockAddAnalyticsJob.mock.callCount(), 1);

      assert.equal(
        mockAddAnalyticsJob.mock.calls[0].arguments[0].eventId,
        event.eventId,
      );
    });

    for (const status of ["pending", "processing", "published"]) {
      await t.test(`${status} event cannot be retried`, async () => {
        const event = await createEvent(status);

        const before = await OutboxEvent.findById(event._id).lean();

        const result = await retryFailedEvent(event.eventId);

        const after = await OutboxEvent.findById(event._id).lean();

        assert.equal(result, false);
        assert.deepEqual(after, before);
      });
    }

    await t.test("Non-existing event cannot be retried", async () => {
      const eventId = randomUUID();

      const result = await retryFailedEvent(eventId);

      assert.equal(result, false);

      const event = await OutboxEvent.findOne({ eventId });

      assert.equal(event, null);
    });

    await t.test("Concurrent manual retries succeed only once", async () => {
      const event = await createEvent("failed");

      const results = await Promise.all(
        Array.from({ length: 10 }, () => retryFailedEvent(event.eventId)),
      );

      assert.equal(results.filter((result) => result === true).length, 1);
      assert.equal(results.filter((result) => result === false).length, 9);

      const updated = await OutboxEvent.findById(event._id).lean();

      assert.equal(updated.status, "pending");
      assert.equal(updated.attempts, 0);
      assert.equal(updated.lastError, null);
      assert.equal(updated.leaseToken, null);
      assert.equal(updated.processingAt, null);
      assert.equal(updated.nextAttemptAt, null);

      console.log("Successful retries: 1");
      console.log("Rejected retries: 9");
    });
  } finally {
    try {
      if (
        mongoose.connection.readyState === 1 &&
        mongoose.connection.name === dbName
      ) {
        await OutboxEvent.deleteMany({
          "payload.userAgent": "manual-retry-test",
        });

        console.log("Test data cleaned");
      }
    } finally {
      await mongoose.disconnect();
      console.log("MongoDB disconnected");
    }
  }
});
