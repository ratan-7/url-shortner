import { analyticsQueue } from "./analytics.queue.js";

const addAnalyticsJob = async (analyticsData) => {
  await analyticsQueue.add("save-analytics", analyticsData);
};

export { addAnalyticsJob };
