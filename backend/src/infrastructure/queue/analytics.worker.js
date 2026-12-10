import { Worker } from "bullmq";
import { queueConnection } from "./connection.js";
import { recordClick } from "../../modules/analytics/analytics.service.js";

const workerHealth = {
  isRunning: false,
  lastCompletedAt: null,
  lastError: null,
};

const startAnalyticsWorker = () => {
  let completedJobs = 0;

  let previousCompletedJobs = 0;

  const throughputTimer = setInterval(() => {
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

  workerHealth.isRunning = worker.isRunning();

  worker.on("completed", (job) => {
    completedJobs++;
    workerHealth.lastCompletedAt = new Date();
    workerHealth.lastError = null;
    console.log(`Analytics job ${job.id} completed`);
    console.log(`Total completed jobs: ${completedJobs}`);
    const processingDuration = (job.finishedOn - job.processedOn) / 1000;

    console.log("Job Processing Duration:", {
      jobId: job.id,
      duration: `${processingDuration.toFixed(2)} seconds`,
    });
  });

  worker.on("failed", (job, error) => {
    workerHealth.lastError = error.message;
    console.error(`Analytics job ${job?.id} failed:`, error.message);
  });

  worker.on("error", (error) => {
    workerHealth.lastError = error.message;
    console.error("Analytics Worker Error:", error.message);
  });

  worker.on("closed", () => {
    clearInterval(throughputTimer);
    workerHealth.isRunning = false;
    console.log("Throughput monitoring stopped");
  });

  return worker;
};

export { startAnalyticsWorker, workerHealth };
