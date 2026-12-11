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

export { getAnalyticsQueue };
