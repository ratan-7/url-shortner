import "../setup.js";
import { env } from "../../src/config/env.js";


import mongoose from "mongoose";
import { randomUUID } from "crypto";
import OutboxEvent from "../../src/infrastructure/queue/outbox.model.js";

const testLeaseRecovery = async () => {
  try {
    await mongoose.connect(env.MONGODB_URI);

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
        userAgent: "lease-ownership-test",
      },
      status: "pending",
      processingAt: null,
      attempts: 0,
    });

    console.log("Test event created:", event.eventId);

    const publisherPromise = publishPendingEvents();

    // Wait until Publisher A claims the event.
    let claimedEvent = null;

    for (let i = 0; i < 30; i++) {
      claimedEvent = await OutboxEvent.findById(event._id);

      if (claimedEvent?.status === "processing") break;

      await new Promise((resolve) => setTimeout(resolve, 100));
    }

    if (!claimedEvent?.leaseToken) {
      throw new Error("Publisher did not claim the event");
    }

    console.log("Publisher A claimed event");

    // Simulate Publisher B taking ownership.
    await OutboxEvent.updateOne(
      {
        _id: event._id,
        status: "processing",
      },
      {
        $set: {
          leaseToken: randomUUID(),
        },
      },
    );

    console.log("Publisher B changed lease token");

    await new Promise((resolve) => setTimeout(resolve, 6000));

    await publisherPromise;

    const updatedEvent = await OutboxEvent.findById(event._id);

    console.log("Final Event:", {
      status: updatedEvent.status,
      attempts: updatedEvent.attempts,
      leaseToken: updatedEvent.leaseToken,
    });
  } catch (error) {
    console.error("Test failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

testLeaseRecovery();
