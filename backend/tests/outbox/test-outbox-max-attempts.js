import "../setup.js";
import { env } from "../../src/config/env.js";
import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import test from "node:test";
import assert from "node:assert/strict";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

test("Outbox maximum publishing attempts", async (t) => {
  const dbName = `outbox_test_${randomUUID().slice(0, 8)}`;

  const mockAddAnalyticsJob = t.mock.fn(async () => {
    return { success: true };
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
        name: "Pending event with exhausted attempts",
        status: "pending",
        attempts: 5,
        expectedStatus: "failed",
        expectedAttempts: 5,
        expectedCalls: 0,
      },
      {
        name: "Expired processing event with exhausted attempts",
        status: "processing",
        attempts: 5,
        stale: true,
        expectedStatus: "failed",
        expectedAttempts: 5,
        expectedCalls: 0,
      },
      {
        name: "Active processing event must remain untouched",
        status: "processing",
        attempts: 5,
        stale: false,
        expectedStatus: "processing",
        expectedAttempts: 5,
        expectedCalls: 0,
      },
      {
        name: "Final publishing attempt is allowed",
        status: "pending",
        attempts: 4,
        expectedStatus: "published",
        expectedAttempts: 5,
        expectedCalls: 1,
      },
    ];

    for (const scenario of scenarios) {
      await t.test(scenario.name, async () => {
        const eventId = randomUUID();

        const isProcessing = scenario.status === "processing";

        const leaseToken = isProcessing ? randomUUID() : null;

        const processingAt = isProcessing
          ? new Date(Date.now() - (scenario.stale ? 120000 : 0))
          : null;

        mockAddAnalyticsJob.mock.resetCalls();

        try {
          const event = await OutboxEvent.create({
            eventId,
            eventType: "click",
            payload: {
              eventId,
              urlId: new mongoose.Types.ObjectId().toString(),
            },
            status: scenario.status,
            attempts: scenario.attempts,
            leaseToken,
            processingAt,
            nextAttemptAt: null,
          });

          await publishPendingEvents();

          const updatedEvent = await OutboxEvent.findById(event._id).lean();

          assert.ok(updatedEvent);

          assert.equal(updatedEvent.status, scenario.expectedStatus);

          assert.equal(updatedEvent.attempts, scenario.expectedAttempts);

          assert.equal(
            mockAddAnalyticsJob.mock.callCount(),
            scenario.expectedCalls,
          );

          if (scenario.expectedStatus === "failed") {
            assert.equal(updatedEvent.leaseToken, null);
            assert.equal(updatedEvent.processingAt, null);
            assert.equal(updatedEvent.nextAttemptAt, null);
            assert.equal(updatedEvent.publishedAt, null);

            assert.equal(
              updatedEvent.lastError,
              "Maximum publishing attempts exhausted",
            );

            await publishPendingEvents();

            const recheckedEvent = await OutboxEvent.findById(event._id).lean();

            assert.equal(recheckedEvent.status, "failed");
            assert.equal(recheckedEvent.attempts, 5);
            assert.equal(mockAddAnalyticsJob.mock.callCount(), 0);
          }

          if (scenario.expectedStatus === "processing") {
            assert.equal(updatedEvent.leaseToken, leaseToken);

            assert.equal(
              updatedEvent.processingAt.getTime(),
              processingAt.getTime(),
            );

            assert.equal(updatedEvent.publishedAt, null);
            assert.equal(updatedEvent.lastError, null);
          }

          if (scenario.expectedStatus === "published") {
            assert.ok(updatedEvent.publishedAt instanceof Date);
            assert.equal(updatedEvent.leaseToken, null);
            assert.equal(updatedEvent.processingAt, null);
            assert.equal(updatedEvent.nextAttemptAt, null);
            assert.equal(updatedEvent.lastError, null);

            assert.equal(
              mockAddAnalyticsJob.mock.calls[0].arguments[0].eventId,
              eventId,
            );
          }
        } finally {
          await OutboxEvent.deleteOne({ eventId });
        }
      });
    }
  } finally {
    await mongoose.disconnect();

    console.log("MongoDB disconnected");
  }
});
