import "../setup.js";
import { env } from "../../src/config/env.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { mock } from "node:test";
import assert from "node:assert/strict";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

const testStaleLeaseRecovery = async () => {
  const eventId = randomUUID();
  const oldLeaseToken = randomUUID();

  const mockAddAnalyticsJob = mock.fn(async (payload) => {
    console.log("Mock analytics job received:", payload.eventId);
  });

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: `outbox_test_${randomUUID().slice(0, 8)}`,
    });

    mock.module("../../src/infrastructure/queue/analytics.producer.js", {
      namedExports: {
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
        userAgent: "stale-lease-recovery-test",
      },
      status: "processing",
      attempts: 1,
      leaseToken: oldLeaseToken,
      processingAt: new Date(Date.now() - 120 * 1000),
      nextAttemptAt: null,
    });

    console.log("Stale event created:", event.eventId);

    await publishPendingEvents();

    const updatedEvent = await OutboxEvent.findById(event._id);

    console.log("Final Event:", {
      status: updatedEvent.status,
      attempts: updatedEvent.attempts,
      leaseToken: updatedEvent.leaseToken,
      processingAt: updatedEvent.processingAt,
      nextAttemptAt: updatedEvent.nextAttemptAt,
      publishedAt: updatedEvent.publishedAt,
      lastError: updatedEvent.lastError,
    });

    console.log("Total enqueue calls:", mockAddAnalyticsJob.mock.callCount());

    assert.equal(updatedEvent.status, "published");
    assert.equal(updatedEvent.attempts, 2);
    assert.equal(updatedEvent.leaseToken, null);
    assert.equal(updatedEvent.processingAt, null);
    assert.equal(updatedEvent.nextAttemptAt, null);
    assert.equal(updatedEvent.lastError, null);
    assert.ok(updatedEvent.publishedAt instanceof Date);

    assert.equal(mockAddAnalyticsJob.mock.callCount(), 1);

    assert.equal(
      mockAddAnalyticsJob.mock.calls[0].arguments[0].eventId,
      eventId,
    );

    console.log("TEST PASSED");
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

await testStaleLeaseRecovery();
