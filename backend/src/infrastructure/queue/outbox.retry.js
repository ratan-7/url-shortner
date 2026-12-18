import OutboxEvent from "./outbox.model.js";

const retryFailedEvent = async (eventId) => {
  const result = await OutboxEvent.updateOne(
    {
      eventId,
      status: "failed",
    },
    {
      $set: {
        status: "pending",
        attempts: 0,
        lastError: null,
        leaseToken: null,
        processingAt: null,
        nextAttemptAt: null,
      },
    },
  );

  return result.modifiedCount === 1;
};

export { retryFailedEvent };
