import mongoose from "mongoose";
import { env } from "../../src/config/env.js";
import { retryFailedEvent } from "../../src/infrastructure/queue/outbox.retry.js";

const main = async () => {
  const eventId = process.argv[2]?.trim();

  if (!eventId) {
    console.error("Please provide an eventId");
    process.exitCode = 1;
    return;
  }

  try {
    await mongoose.connect(env.MONGODB_URI);

    const retried = await retryFailedEvent(eventId);

    if (retried) {
      console.log("Event scheduled for retry:", eventId);
    } else {
      console.log("Event not found or not in failed state");
      process.exitCode = 1;
    }
  } catch (error) {
    console.error("Retry failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

main();
