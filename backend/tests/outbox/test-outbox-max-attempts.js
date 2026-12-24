import "../setup.js";
import { env } from "../../src/config/env.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

const testMaxAttempts = async () => {
  const eventId = randomUUID();

  try {
    await mongoose.connect(env.MONGODB_URI, {
      dbName: `outbox_test_${randomUUID().slice(0, 8)}`,
    });

    const { publishPendingEvents } =
      await import("../../src/infrastructure/queue/outbox.publisher.js");

    await OutboxEvent.create({
      eventId,
      eventType: "click",
      payload: { eventId },
      status: "processing",
      attempts: 5,
      leaseToken: randomUUID(),
      processingAt: new Date(Date.now() - 120 * 1000),
      nextAttemptAt: new Date(Date.now() - 180 * 1000),
    });

    console.log("Exhausted stale event created:", eventId);

    await publishPendingEvents();

    const event = await OutboxEvent.findOne({ eventId });

    console.log("Final Event:", {
      status: event.status,
      attempts: event.attempts,
      leaseToken: event.leaseToken,
      processingAt: event.processingAt,
      lastError: event.lastError,
      nextAttemptAt: event.nextAttemptAt,
    });

    if (
      event.status === "failed" &&
      event.attempts === 5 &&
      event.leaseToken === null &&
      event.processingAt === null &&
      event.nextAttemptAt === null &&
      event.lastError === "Maximum publishing attempts exhausted"
    ) {
      console.log("TEST PASSED");
    } else {
      console.log("TEST FAILED");
      process.exitCode = 1;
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
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
    }
  }
};

testMaxAttempts();
