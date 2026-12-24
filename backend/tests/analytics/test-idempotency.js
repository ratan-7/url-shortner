import "../setup.js";
import mongoose from "mongoose";
import connectDB from "../../src/infrastructure/database/connection.js";
import { recordClick } from "../../src/modules/analytics/analytics.service.js";

const test = async () => {
  try {
    await connectDB();

    const eventData = {
      eventId: "c15e999f-96e7-4ce7-ab16-e015f3153947",
      urlId: "6b169fb4d724aff393af364a",
      referer: null,
      userAgent: "Idempotency-Test",
    };

    await recordClick(eventData);
    await recordClick(eventData);

    console.log("Duplicate event test completed");
  } catch (error) {
    console.error(error);
  } finally {
    await mongoose.disconnect();
  }
};

test();
