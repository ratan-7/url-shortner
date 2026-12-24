import "../setup.js";
import { env } from "../../src/config/env.js";

import mongoose from "mongoose";
import { randomUUID } from "node:crypto";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

const testHeartbeatIntegration = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);
    console.log("MongoDB Connected");

    const { publishPendingEvents } =
      await import("../../src/infrastructure/queue/outbox.publisher.js");

    const eventId = randomUUID();

    const event = await OutboxEvent.create({
      eventId,
      eventType: "click",
      payload: {
        eventId,
        urlId: "6b1bcd891555f1dfd44daf2c",
        referer: null,
        userAgent: "heartbeat-integration-test",
      },
      status: "pending",
      processingAt: null,
      attempts: 0,
    });

    console.log("Test event created:", event.eventId);

    await publishPendingEvents();

    const finalEvent = await OutboxEvent.findOne({ eventId });

    console.log("\nFinal Event:", {
      status: finalEvent.status,
      attempts: finalEvent.attempts,
      leaseToken: finalEvent.leaseToken,
      processingAt: finalEvent.processingAt,
      publishedAt: finalEvent.publishedAt,
    });
  } catch (error) {
    console.error("Integration test failed:", error);
  } finally {
    await mongoose.disconnect();
    console.log("MongoDB Disconnected");
  }
};

testHeartbeatIntegration();
