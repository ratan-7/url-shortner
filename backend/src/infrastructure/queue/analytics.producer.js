import { getAnalyticsQueue } from "./analytics.queue.js";

const addAnalyticsJob = async (analyticsData) => {
  const analyticsQueue = getAnalyticsQueue();
  await analyticsQueue.add("save-analytics", analyticsData, {
    jobId: analyticsData.eventId,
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
