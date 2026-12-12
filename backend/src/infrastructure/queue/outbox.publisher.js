import OutboxEvent from "./outbox.model.js";
import { addAnalyticsJob } from "./analytics.producer.js";

const LEASE_TIMEOUT = 60 * 1000;
const publishPendingEvents = async () => {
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

  try {
    await addAnalyticsJob(event.payload);
    await OutboxEvent.findByIdAndUpdate(event._id, {
      $set: {
        status: "published",
        publishedAt: new Date(),
        processingAt: null,
        lastError: null,
      },
    });

    console.log("Outbox Event Published:", event.eventId);
  } catch (error) {
    await OutboxEvent.findByIdAndUpdate(event._id, {
      $set: {
        status: "pending",
        lastError: error.message,
        processingAt: null,
      },
    });

    console.log("Outbox Published failed:", error.message);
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
