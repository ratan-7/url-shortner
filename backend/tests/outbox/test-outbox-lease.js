import "../setup.js";
import { env } from "../../src/config/env.js";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

test("Outbox lease ownership protection", async (t) => {
  const dbName = `outbox_test_${randomUUID().slice(0, 8)}`;

  let simulateFailure = false;
  let originalToken = null;
  let newToken = null;
  let ownershipChanged = false;

  const mockAddAnalyticsJob = t.mock.fn(async (payload) => {
    const event = await OutboxEvent.findOne({
      eventId: payload.eventId,
    }).lean();

    originalToken = event.leaseToken;
    newToken = randomUUID();

    console.log("Publisher A claimed event");

    const result = await OutboxEvent.updateOne(
      {
        _id: event._id,
        status: "processing",
        leaseToken: originalToken,
      },
      {
        $set: {
          leaseToken: newToken,
          processingAt: new Date(),
        },
      },
    );

    ownershipChanged = result.modifiedCount === 1;

    console.log("Publisher B changed lease token");

    if (simulateFailure) {
      throw new Error("Simulated queue failure");
    }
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

    const scenarios = [
      {
        name: "Ownership lost during successful enqueue",
        failure: false,
      },
      {
        name: "Ownership lost during failed enqueue",
        failure: true,
      },
    ];

    for (const scenario of scenarios) {
      await t.test(scenario.name, async () => {
        const eventId = randomUUID();

        simulateFailure = scenario.failure;
        originalToken = null;
        newToken = null;
        ownershipChanged = false;

        mockAddAnalyticsJob.mock.resetCalls();

        try {
          const event = await OutboxEvent.create({
            eventId,
            eventType: "click",
            payload: {
              eventId,
              urlId: new mongoose.Types.ObjectId().toString(),
              referer: null,
              userAgent: "lease-ownership-test",
            },
            status: "pending",
            attempts: 0,
          });

          await publishPendingEvents();

          const updatedEvent = await OutboxEvent.findById(event._id).lean();

          assert.ok(updatedEvent);
          assert.ok(originalToken);
          assert.ok(newToken);

          assert.equal(ownershipChanged, true);

          assert.notEqual(originalToken, newToken);

          assert.equal(updatedEvent.status, "processing");

          assert.equal(updatedEvent.leaseToken, newToken);

          assert.equal(updatedEvent.attempts, 1);

          assert.equal(updatedEvent.publishedAt, null);

          assert.equal(updatedEvent.nextAttemptAt, null);

          assert.equal(updatedEvent.lastError, null);

          assert.ok(updatedEvent.processingAt instanceof Date);

          assert.equal(mockAddAnalyticsJob.mock.callCount(), 1);

          console.log("PASS: New ownership preserved");

          console.log("PASS: Stale publisher cannot overwrite event");
        } finally {
          await OutboxEvent.deleteOne({ eventId });

          console.log("Test data cleaned");
        }
      });
    }
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
});
