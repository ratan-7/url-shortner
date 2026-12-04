import { Queue } from "bullmq";
import { queueConnection } from "./connection.js";

const analyticsQueue = new Queue("analytics", {
  connection: queueConnection,
});

export { analyticsQueue };
