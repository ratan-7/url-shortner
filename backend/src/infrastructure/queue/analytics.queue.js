import { Queue } from "bullmq";
import { queueConnection } from "./connection.js";

let analyticsQueue = null;

const getAnalyticsQueue = () => {
  if (!analyticsQueue) {
    analyticsQueue = new Queue("analytics", {
      connection: queueConnection,
    });
  }

  return analyticsQueue;
};

const closeAnalyticsQueue = async () => {
  if (!analyticsQueue) return;

  await analyticsQueue.close();

  analyticsQueue = null;

  console.log("Analytics queue closed");
};

export { getAnalyticsQueue, closeAnalyticsQueue };
