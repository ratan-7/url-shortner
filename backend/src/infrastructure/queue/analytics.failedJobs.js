import { analyticsQueue } from "./analytics.queue.js";

const getFailedAnalyticsJobs = async () => {
  const failedJobs = await analyticsQueue.getFailed(0, 49);

  return failedJobs.map((job) => ({
    jobId: job.id,
    jobName: job.name,
    data: job.data,
    failedReason: job.failedReason,
    attemptsMade: job.attemptsMade,
  }));
};

const retryAnalyticsJob = async (jobId) => {
  const job = await analyticsQueue.getJob(jobId);

  if (!job) {
    throw new Error("Analytics job not found");
  }

  if ((await job.getState()) !== "failed") {
    throw new Error("Job is not in failed state");
  }

  await job.retry();

  return {
    success: true,
    message: `Job ${jobId} queued for retry`,
  };
};

export { getFailedAnalyticsJobs, retryAnalyticsJob };
