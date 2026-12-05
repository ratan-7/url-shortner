import { analyticsQueue } from "./analytics.queue.js";

const addAnalyticsJob = async (analyticsData) => {
  await analyticsQueue.add("save-analytics", analyticsData, {
    attempts: 3,
    backoff: {
      type: "exponential",
      delay: 1000,
    },
    removeOnFail: false,
    removeOnComplete: 1000,
  });
};

export { addAnalyticsJob };
