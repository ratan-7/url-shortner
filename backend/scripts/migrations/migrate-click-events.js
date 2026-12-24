import mongoose from "mongoose";
import { env } from "../../src/config/env.js";
import ClickEvent from "../../src/modules/analytics/clickEvent.model.js";

const filter = {
  $or: [{ eventId: { $exists: false } }, { eventId: null }, { eventId: "" }],
};

const migrateClickEvents = async () => {
  const apply = process.argv.includes("--apply");

  try {
    await mongoose.connect(env.MONGODB_URI, {
      autoIndex: false,
      autoCreate: false,
    });

    if (!apply) {
      const count = await ClickEvent.collection.countDocuments(filter);

      console.log("Dry run completed");
      console.log("Documents requiring migration:", count);
      return;
    }

    const result = await ClickEvent.collection.updateMany(filter, [
      {
        $set: {
          eventId: {
            $concat: ["legacy-", { $toString: "$_id" }],
          },
        },
      },
    ]);

    console.log("Migration completed:", {
      matched: result.matchedCount,
      modified: result.modifiedCount,
    });
  } catch (error) {
    console.error("Migration failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

migrateClickEvents();
