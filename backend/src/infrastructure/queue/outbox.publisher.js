import { randomUUID } from "node:crypto";
import OutboxEvent from "./outbox.model.js";
import { addAnalyticsJob } from "./analytics.producer.js";

const LEASE_TIMEOUT = 60 * 1000;
const MAX_ATTEMPTS = 5;
const BATCH_SIZE = 10;
const POLL_INTERVAL = 5000;
const BASE_RETRY_DELAY = 5000;

const calculateNextAttemptAt = (attempts) => {
  const delay = BASE_RETRY_DELAY * 2 ** (attempts - 1);

  return new Date(Date.now() + delay);
};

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

const renewLeaseWithRetry = async (
  eventId,
  leaseToken,
  renewFn = renewLease,
) => {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const renewed = await renewFn(eventId, leaseToken);

      if (!renewed) {
        return {
          success: false,
          ownershipLost: true,
        };
      }

      return {
        success: true,
        ownershipLost: false,
      };
    } catch (error) {
      console.error(`Heartbeat attempt ${attempt} failed:`, error.message);

      if (attempt === 3) {
        return {
          success: false,
          ownershipLost: false,
        };
      }

      await new Promise((resolve) => setTimeout(resolve, 1000 * attempt));
    }
  }
};

const hasLeaseOwnership = async (eventId, leaseToken) => {
  return await OutboxEvent.exists({
    eventId,
    status: "processing",
    leaseToken,
  });
};

const markExhaustedEvents = async () => {
  await OutboxEvent.updateMany(
    {
      attempts: { $gte: MAX_ATTEMPTS },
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
        status: "failed",
        processingAt: null,
        leaseToken: null,
        nextAttemptAt: null,
        lastError: "Maximum publishing attempts exhausted",
      },
    },
  );
};

const publishSingleEvent = async () => {
  const leaseToken = randomUUID();

  const event = await OutboxEvent.findOneAndUpdate(
    {
      attempts: { $lt: MAX_ATTEMPTS },
      $or: [
        {
          status: "pending",
          $or: [
            { nextAttemptAt: null },
            { nextAttemptAt: { $lte: new Date() } },
          ],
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

  let ownershipLost = false;
  let heartbeatInProgress = false;
  let heartbeatPromise = null;

  const heartbeatTimer = setInterval(() => {
    if (heartbeatInProgress || ownershipLost) return;

    heartbeatInProgress = true;

    heartbeatPromise = (async () => {
      try {
        const result = await renewLeaseWithRetry(event.eventId, leaseToken);

        if (result.success) {
          console.log("Heartbeat renewed:", event.eventId);
          return;
        }

        ownershipLost = true;

        console.log(
          result.ownershipLost
            ? "Lease ownership lost:"
            : "Heartbeat failed. Ownership uncertain:",
          event.eventId,
        );
      } catch (error) {
        ownershipLost = true;
        console.error("Unexpected heartbeat error:", error.message);
      } finally {
        heartbeatInProgress = false;
      }
    })();
  }, 20 * 1000);

  try {
    if (ownershipLost) {
      console.log("Publishing cancelled: ownership lost", event.eventId);
      return;
    }

    const hasOwnership = await hasLeaseOwnership(event.eventId, leaseToken);

    if (!hasOwnership) {
      ownershipLost = true;
      console.log("Publishing cancelled: lease no longer owned", event.eventId);
      return;
    }

    await addAnalyticsJob(event.payload);

    if (ownershipLost) {
      console.log(
        "Ownership lost after enqueue. Event may be delivered again:",
        event.eventId,
      );
      return;
    }

    const stillOwnsLease = await hasLeaseOwnership(event.eventId, leaseToken);

    if (!stillOwnsLease) {
      ownershipLost = true;
      console.log("Final ownership check failed:", event.eventId);
      return;
    }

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
          nextAttemptAt: null,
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
    const maxAttemptsReached = event.attempts >= MAX_ATTEMPTS;

    await OutboxEvent.updateOne(
      {
        _id: event._id,
        status: "processing",
        leaseToken,
      },
      {
        $set: {
          status: maxAttemptsReached ? "failed" : "pending",
          processingAt: null,
          leaseToken: null,
          nextAttemptAt: maxAttemptsReached
            ? null
            : calculateNextAttemptAt(event.attempts),
          lastError: error.message,
        },
      },
    );

    console.log(
      maxAttemptsReached
        ? "Outbox Maximum Attempts Reached:"
        : "Outbox Publishing Failed:",
      event.eventId,
      error.message,
    );
  } finally {
    clearInterval(heartbeatTimer);

    if (heartbeatPromise) {
      await heartbeatPromise;
    }
  }
};

const publishPendingEvents = async () => {
  await markExhaustedEvents();

  const tasks = Array.from({ length: BATCH_SIZE }, () => publishSingleEvent());

  const results = await Promise.allSettled(tasks);

  for (const result of results) {
    if (result.status === "rejected") {
      console.error("Outbox batch task failed:", result.reason?.message);
    }
  }
};

let currentBatch = null;
let publisherTimer = null;

const startOutboxPublisher = () => {
  if (publisherTimer) return publisherTimer;

  publisherTimer = setInterval(() => {
    if (currentBatch) return;

    currentBatch = publishPendingEvents()
      .catch((error) => {
        console.error("Outbox Publisher Error:", error.message);
      })
      .finally(() => {
        currentBatch = null;
      });
  }, POLL_INTERVAL);

  return publisherTimer;
};

const stopOutboxPublisher = async () => {
  if (publisherTimer) {
    clearInterval(publisherTimer);
    publisherTimer = null;

    console.log("Outbox polling stopped");
  }

  if (currentBatch) {
    console.log("Waiting for active outbox batch...");
    await currentBatch;
  }

  console.log("Outbox publisher stopped");
};

export {
  publishPendingEvents,
  startOutboxPublisher,
  stopOutboxPublisher,
  renewLeaseWithRetry,
};
