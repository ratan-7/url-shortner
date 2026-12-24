import "../setup.js";
import { env } from "../../src/config/env.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { mock } from "node:test";
import assert from "node:assert/strict";

import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";
import { retryFailedEvent } from "../../src/infrastructure/queue/outbox.retry.js";

const main = async () => {
  const eventId = randomUUID();

  const mockAddAnalyticsJob = mock.fn(async () => {});

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: `outbox_test_${randomUUID().slice(0, 8)}`,
    });

    mock.module("../../src/infrastructure/queue/analytics.producer.js", {
      exports: {
        addAnalyticsJob: mockAddAnalyticsJob,
      },
    });

    const { publishPendingEvents } =
      await import("../../src/infrastructure/queue/outbox.publisher.js");

    await OutboxEvent.create({
      eventId,
      eventType: "click",
      payload: {
        eventId,
        urlId: new mongoose.Types.ObjectId().toString(),
        userAgent: "manual-retry-test",
      },
      status: "failed",
      attempts: 5,
      lastError: "Simulated publishing failure",
      nextAttemptAt: new Date(Date.now() + 60000),
      leaseToken: randomUUID(),
      processingAt: new Date(),
    });

    console.log("Failed test event created:", eventId);

    const retried = await retryFailedEvent(eventId);

    assert.equal(retried, true);

    console.log("Manual retry PASSED");

    const pendingEvent = await OutboxEvent.findOne({ eventId });

    console.log("After manual retry:", {
      status: pendingEvent.status,
      attempts: pendingEvent.attempts,
      nextAttemptAt: pendingEvent.nextAttemptAt,
      leaseToken: pendingEvent.leaseToken,
      processingAt: pendingEvent.processingAt,
      lastError: pendingEvent.lastError,
    });

    assert.equal(pendingEvent.status, "pending");
    assert.equal(pendingEvent.attempts, 0);
    assert.equal(pendingEvent.nextAttemptAt, null);
    assert.equal(pendingEvent.leaseToken, null);
    assert.equal(pendingEvent.processingAt, null);
    assert.equal(pendingEvent.lastError, null);

    console.log("Metadata reset PASSED");

    await publishPendingEvents();

    const publishedEvent = await OutboxEvent.findOne({ eventId });

    assert.equal(publishedEvent.status, "published");
    assert.equal(publishedEvent.attempts, 1);
    assert.equal(publishedEvent.nextAttemptAt, null);
    assert.ok(publishedEvent.publishedAt instanceof Date);
    assert.equal(mockAddAnalyticsJob.mock.callCount(), 1);

    console.log("Immediate publishing PASSED");

    const retryPublished = await retryFailedEvent(eventId);

    assert.equal(retryPublished, false);

    console.log("Published event retry protection PASSED");

    console.log("\nALL TESTS PASSED (4/4)");
  } catch (error) {
    console.error("TEST FAILED:", error.message);
    process.exitCode = 1;
  } finally {
    mock.restoreAll();

    try {
      if (mongoose.connection.readyState === 1) {
        await OutboxEvent.deleteOne({ eventId });
      }
    } catch (error) {
      console.error("Cleanup failed:", error.message);
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
    }
  }
};

await main();
