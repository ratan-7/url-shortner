import "../setup.js";
import { analyticsQueue } from "../../src/infrastructure/queue/analytics.queue.js";
const waitingJobs = await analyticsQueue.getJobs(["waiting"], 0, -1);

for (const job of waitingJobs) {
  if (job.name === "monitoring-test") {
    await job.remove();
  }
}

console.log("Monitoring test jobs cleaned");
