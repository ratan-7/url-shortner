import { Worker } from "bullmq";
import { queueConnection } from "./connection.js";
import { recordClick } from "../../modules/analytics/analytics.service.js";

const startAnalyticsWorker = () => {
  const worker = new Worker(
    "analytics",
    async (job) => {
      if (job.name === "save-analytics") {
        await recordClick(job.data);
      }
    },
    {
      connection: queueConnection,
      concurrency: 5,
    },
  );

  worker.on("completed", (job) => {
    console.log(`Analytics job ${job.id} completed`);
  });

  worker.on("failed", (job, error) => {
    console.error(`Analytics job ${job?.id} failed:`, error.message);
  });

  worker.on("error", (error) => {
    console.error("Analytics Worker Error:", error.message);
  });

  return worker;
};

export { startAnalyticsWorker };
