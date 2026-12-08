import { Worker } from "bullmq";
import { queueConnection } from "./connection.js";
import { recordClick } from "../../modules/analytics/analytics.service.js";

const startAnalyticsWorker = () => {
  let completedJobs = 0;

  let previousCompletedJobs = 0;

  setInterval(() => {
    const processedJobs = completedJobs - previousCompletedJobs;

    console.log("Worker Throughput:", {
      jobsPerMinute: processedJobs,
      jobsPerSecond: (processedJobs / 60).toFixed(2),
    });

    previousCompletedJobs = completedJobs;
  }, 60 * 1000);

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
    completedJobs++;

    console.log(`Analytics job ${job.id} completed`);
    console.log(`Total completed jobs: ${completedJobs}`);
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
