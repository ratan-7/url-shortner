import "../setup.js";
import { env } from "../../src/config/env.js";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import test from "node:test";
import assert from "node:assert/strict";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

test("Heartbeat renews lease during slow publishing", async (t) => {
  const eventId = randomUUID();

  const dbName = `outbox_test_${randomUUID().slice(0, 8)}`;

  let claimedEvent = null;
  let renewedEvent = null;

  const mockAddAnalyticsJob = t.mock.fn(async () => {
    claimedEvent = await OutboxEvent.findOne({ eventId }).lean();

    console.log("Event claimed");
    console.log("Initial processingAt:", claimedEvent.processingAt);

    const start = Date.now();

    while (Date.now() - start < 35000) {
      await sleep(500);

      const currentEvent = await OutboxEvent.findOne({
        eventId,
      }).lean();

      if (
        currentEvent?.processingAt &&
        currentEvent.processingAt.getTime() >
          claimedEvent.processingAt.getTime()
      ) {
        renewedEvent = currentEvent;

        console.log("Heartbeat detected");
        console.log("Updated processingAt:", currentEvent.processingAt);

        return;
      }
    }

    throw new Error("Heartbeat renewal timeout");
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
        userAgent: "heartbeat-integration-test",
      },
      status: "pending",
      attempts: 0,
    });

    console.log("Test event created:", event.eventId);

    await publishPendingEvents();

    const finalEvent = await OutboxEvent.findById(event._id).lean();

    assert.ok(claimedEvent, "Event was not claimed");
    assert.equal(claimedEvent.status, "processing");
    assert.ok(claimedEvent.leaseToken);
    assert.ok(claimedEvent.processingAt instanceof Date);

    console.log("PASS: Event claimed successfully");

    assert.ok(renewedEvent, "Heartbeat did not renew the lease");

    assert.ok(
      renewedEvent.processingAt.getTime() > claimedEvent.processingAt.getTime(),
      "Processing timestamp was not updated",
    );

    console.log("PASS: Heartbeat renewed processing timestamp");

    assert.equal(renewedEvent.status, "processing");

    assert.equal(
      renewedEvent.leaseToken,
      claimedEvent.leaseToken,
      "Lease ownership changed unexpectedly",
    );

    assert.equal(renewedEvent.attempts, 1);

    console.log("PASS: Lease ownership preserved");

    assert.ok(finalEvent, "Final event not found");
    assert.equal(finalEvent.status, "published");
    assert.equal(finalEvent.attempts, 1);
    assert.equal(finalEvent.leaseToken, null);
    assert.equal(finalEvent.processingAt, null);
    assert.equal(finalEvent.nextAttemptAt, null);
    assert.equal(finalEvent.lastError, null);
    assert.ok(finalEvent.publishedAt instanceof Date);

    console.log("PASS: Event published successfully");

    assert.equal(mockAddAnalyticsJob.mock.callCount(), 1);

    assert.equal(
      mockAddAnalyticsJob.mock.calls[0].arguments[0].eventId,
      eventId,
    );

    console.log("PASS: Event enqueued exactly once");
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
