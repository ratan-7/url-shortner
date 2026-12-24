import "../setup.js";
import { env } from "../../src/config/env.js";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

test("Outbox publishing failure and exponential backoff", async (t) => {
  const eventId = randomUUID();
  const dbName = `outbox_test_${randomUUID().slice(0, 8)}`;

  const failureMessage = "Simulated Redis publishing failure";

  const mockAddAnalyticsJob = t.mock.fn(async () => {
    throw new Error(failureMessage);
  });

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName,
    });

    await OutboxEvent.init();

    console.log("Test database connected:", dbName);

    t.mock.module("../../src/infrastructure/queue/analytics.producer.js", {
      exports: {
        addAnalyticsJob: mockAddAnalyticsJob,
      },
    });

    const { publishPendingEvents } =
      await import("../../src/infrastructure/queue/outbox.publisher.js");

    const event = await OutboxEvent.create({
      eventId,
      eventType: "click",
      payload: {
        eventId,
        urlId: new mongoose.Types.ObjectId().toString(),
        referer: null,
        userAgent: "publishing-failure-test",
      },
      status: "pending",
      attempts: 0,
    });

    const expectedDelays = [5000, 10000, 20000, 40000];

    for (let attempt = 1; attempt <= 5; attempt++) {
      const startedAt = Date.now();

      await publishPendingEvents();

      const finishedAt = Date.now();

      const updatedEvent = await OutboxEvent.findById(event._id).lean();

      assert.ok(updatedEvent);

      assert.equal(updatedEvent.attempts, attempt);

      assert.equal(updatedEvent.leaseToken, null);

      assert.equal(updatedEvent.processingAt, null);

      assert.equal(updatedEvent.publishedAt, null);

      assert.equal(updatedEvent.lastError, failureMessage);

      assert.equal(mockAddAnalyticsJob.mock.callCount(), attempt);

      if (attempt < 5) {
        const expectedDelay = expectedDelays[attempt - 1];

        assert.equal(updatedEvent.status, "pending");

        assert.ok(updatedEvent.nextAttemptAt instanceof Date);

        const retryAt = updatedEvent.nextAttemptAt.getTime();

        assert.ok(
          retryAt >= startedAt + expectedDelay &&
            retryAt <= finishedAt + expectedDelay,
          `Incorrect retry delay for attempt ${attempt}`,
        );

        console.log(
          `PASS: Attempt ${attempt} scheduled retry after ${expectedDelay / 1000}s`,
        );

        await publishPendingEvents();

        const beforeRetry = await OutboxEvent.findById(event._id).lean();

        assert.equal(beforeRetry.status, "pending");

        assert.equal(beforeRetry.attempts, attempt);

        assert.equal(beforeRetry.nextAttemptAt.getTime(), retryAt);

        assert.equal(mockAddAnalyticsJob.mock.callCount(), attempt);

        console.log("PASS: Immediate retry prevented");

        await OutboxEvent.updateOne(
          {
            _id: event._id,
            status: "pending",
          },
          {
            $set: {
              nextAttemptAt: new Date(Date.now() - 1000),
            },
          },
        );
      } else {
        assert.equal(updatedEvent.status, "failed");

        assert.equal(updatedEvent.nextAttemptAt, null);

        console.log("PASS: Maximum attempts reached");
      }
    }

    await publishPendingEvents();

    const finalEvent = await OutboxEvent.findById(event._id).lean();

    assert.equal(finalEvent.status, "failed");
    assert.equal(finalEvent.attempts, 5);
    assert.equal(finalEvent.nextAttemptAt, null);
    assert.equal(mockAddAnalyticsJob.mock.callCount(), 5);

    console.log("PASS: Failed event not automatically retried");
  } finally {
    try {
      if (mongoose.connection.readyState === 1) {
        await OutboxEvent.deleteOne({ eventId });

        console.log("Test data cleaned");
      }
    } finally {
      await mongoose.disconnect();

      console.log("MongoDB disconnected");
    }
  }
});
