import { randomUUID } from "node:crypto";
import OutboxEvent from "./outbox.model.js";
import { addAnalyticsJob } from "./analytics.producer.js";

const LEASE_TIMEOUT = 60 * 1000;

const renewLease = async (eventId, leaseToken) => {
  const result = await OutboxEvent.updateOne(
    {
      eventId,
      status: "processing",
      leaseToken,
    },
    {
      $set: {
        processingAt: new Date(),
      },
    },
  );

  return result.modifiedCount === 1;
};

const publishPendingEvents = async () => {
  const leaseToken = randomUUID();

  const event = await OutboxEvent.findOneAndUpdate(
    {
      $or: [
        {
          status: "pending",
        },
        {
          status: "processing",
          processingAt: {
            $lt: new Date(Date.now() - LEASE_TIMEOUT),
          },
        },
      ],
    },
    {
      $set: {
        status: "processing",
        processingAt: new Date(),
        leaseToken,
      },
      $inc: {
        attempts: 1,
      },
    },
    {
      sort: {
        createdAt: 1,
      },
      returnDocument: "after",
    },
  );

  if (!event) {
    return;
  }

  console.log("Claimed Outbox event:", event.eventId);
  const heartbeatTimer = setInterval(async () => {
    try {
      const renewed = await renewLease(event.eventId, leaseToken);

      if (renewed) {
        console.log("Heartbeat renewed:", event.eventId);
      } else {
        console.log("Lease renewal failed:", event.eventId);
      }

      if (!renewed) {
        console.log("Lease renewal failed:", event.eventId);
      }
    } catch (error) {
      console.error("Heartbeat error:", error.message);
    }
  }, 20 * 1000);

  try {
    await addAnalyticsJob(event.payload);

    const result = await OutboxEvent.updateOne(
      {
        _id: event._id,
        status: "processing",
        leaseToken,
      },
      {
        $set: {
          status: "published",
          publishedAt: new Date(),
          processingAt: null,
          leaseToken: null,
          lastError: null,
        },
      },
    );

    if (result.modifiedCount !== 1) {
      console.log("Event ownership lost:", event.eventId);
    } else {
      console.log("Outbox Event Published:", event.eventId);
    }
  } catch (error) {
    await OutboxEvent.updateOne(
      {
        _id: event._id,
        status: "processing",
        leaseToken,
      },
      {
        $set: {
          status: "pending",
          processingAt: null,
          leaseToken: null,
          lastError: error.message,
        },
      },
    );

    console.log("Outbox Publishing Failed:", error.message);
  } finally {
    clearInterval(heartbeatTimer);
  }
};

let isPublishing = false;

const startOutboxPublisher = () => {
  const publisherTimer = setInterval(async () => {
    if (isPublishing) return;

    isPublishing = true;

    try {
      await publishPendingEvents();
    } catch (error) {
      console.error("Outbox Publisher Error:", error.message);
    } finally {
      isPublishing = false;
    }
  }, 5000);

  return publisherTimer;
};

export { publishPendingEvents, startOutboxPublisher };
