import "../setup.js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import mongoose from "mongoose";
import connectDB from "../../src/infrastructure/database/connection.js";
import { recordClick } from "../../src/modules/analytics/analytics.service.js";
import ClickEvent from "../../src/modules/analytics/clickEvent.model.js";
import URL from "../../src/modules/urls/url.model.js";

const test = async () => {
  const urlId = new mongoose.Types.ObjectId();

  try {
    await connectDB();

    await Promise.all([URL.init(), ClickEvent.init()]);

    const url = await URL.create({
      _id: urlId,
      originalUrl: "https://example.com",
      shortCode: `test-${randomUUID()}`,
      ownerType: "guest",
    });

    const eventData = {
      eventId: randomUUID(),
      urlId: url._id,
      referer: null,
      userAgent: "Idempotency-Test",
    };

    const verifyCounts = async (expected) => {
      const updatedUrl = await URL.findById(urlId);

      const eventCount = await ClickEvent.countDocuments({
        urlId,
      });

      assert.ok(updatedUrl, "Test URL must exist");

      assert.equal(
        updatedUrl.clickCount,
        expected,
        "Unexpected URL click count",
      );

      assert.equal(eventCount, expected, "Unexpected click event count");
    };

    await verifyCounts(0);

    await recordClick(eventData);
    await verifyCounts(1);

    console.log("PASS: First click recorded");

    await recordClick(eventData);
    await verifyCounts(1);

    console.log("PASS: Duplicate event ignored");

    await recordClick({
      ...eventData,
      eventId: randomUUID(),
    });

    await verifyCounts(2);

    console.log("PASS: Different event recorded");

    const concurrentEvent = {
      ...eventData,
      eventId: randomUUID(),
    };

    const results = await Promise.allSettled(
      Array.from({ length: 5 }, () => recordClick(concurrentEvent)),
    );

    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
      console.error(
        "Concurrent errors:",
        failed.map((result) => result.reason.message),
      );
    }

    await verifyCounts(3);

    assert.equal(failed.length, 0, "Concurrent event processing failed");

    console.log("PASS: Concurrent duplicate events handled correctly");

    console.log("Idempotency test passed");
  } catch (error) {
    console.error("Idempotency test failed:", error);
    process.exitCode = 1;
  } finally {
    try {
      if (mongoose.connection.readyState === 1) {
        await ClickEvent.deleteMany({ urlId });
        await URL.deleteOne({ _id: urlId });

        console.log("Test data cleaned");
      }
    } catch (error) {
      console.error("Cleanup failed:", error);
      process.exitCode = 1;
    } finally {
      await mongoose.disconnect();
    }
  }
};

test();
