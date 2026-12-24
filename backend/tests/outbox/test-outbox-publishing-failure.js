import "../setup.js";
import { env } from "../../src/config/env.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

const testPublishingFailure = async () => {
  const eventId = `invalid:${randomUUID()}`;
  let exitCode = 1;

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: `outbox_test_${randomUUID().slice(0, 8)}`,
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
      attempts: 3,
    });

    console.log("Test event created:", eventId);

    await publishPendingEvents();

    const updatedEvent = await OutboxEvent.findById(event._id);

    console.log("Final Event:", {
      status: updatedEvent.status,
      attempts: updatedEvent.attempts,
      leaseToken: updatedEvent.leaseToken,
      processingAt: updatedEvent.processingAt,
      lastError: updatedEvent.lastError,
      nextAttemptAt: updatedEvent.nextAttemptAt,
      retryDelaySeconds: updatedEvent.nextAttemptAt
        ? Math.round((updatedEvent.nextAttemptAt.getTime() - Date.now()) / 1000)
        : null,
    });

    if (
      updatedEvent.nextAttemptAt instanceof Date &&
      updatedEvent.nextAttemptAt.getTime() > Date.now() &&
      updatedEvent.status === "pending" &&
      updatedEvent.attempts === 4 &&
      updatedEvent.leaseToken === null &&
      updatedEvent.processingAt === null &&
      updatedEvent.lastError?.includes("Custom Id cannot contain")
    ) {
      console.log("Backoff scheduled successfully");

      console.log("\nTesting immediate retry...");

      await publishPendingEvents();

      const beforeRetry = await OutboxEvent.findById(event._id);

      console.log("Before retry time:", {
        status: beforeRetry.status,
        attempts: beforeRetry.attempts,
      });

      if (beforeRetry.status !== "pending" || beforeRetry.attempts !== 4) {
        throw new Error("Event claimed before retry time");
      }

      console.log("Immediate retry prevented");

      const waitTime = Math.max(
        0,
        updatedEvent.nextAttemptAt.getTime() - Date.now(),
      );

      console.log("\nWaiting for retry eligibility...");

      await new Promise((resolve) => setTimeout(resolve, waitTime + 1000));

      await publishPendingEvents();

      const afterRetry = await OutboxEvent.findById(event._id);

      console.log("After retry time:", {
        status: afterRetry.status,
        attempts: afterRetry.attempts,
        nextAttemptAt: afterRetry.nextAttemptAt,
        leaseToken: afterRetry.leaseToken,
        processingAt: afterRetry.processingAt,
      });

      if (
        afterRetry.status === "failed" &&
        afterRetry.attempts === 5 &&
        afterRetry.nextAttemptAt === null &&
        afterRetry.leaseToken === null &&
        afterRetry.processingAt === null
      ) {
        console.log("TEST PASSED");
        exitCode = 0;
      } else {
        console.log("TEST FAILED");
      }
    } else {
      console.log("TEST FAILED");
    }
  } catch (error) {
    console.error("Test error:", error.message);
  } finally {
    try {
      if (mongoose.connection.readyState === 1) {
        await OutboxEvent.deleteOne({ eventId });
      }
    } catch (error) {
      console.error("Cleanup failed:", error.message);
      exitCode = 1;
    }

    await mongoose.disconnect();
    process.exit(exitCode);
  }
};

testPublishingFailure();
