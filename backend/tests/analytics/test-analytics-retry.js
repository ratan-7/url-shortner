import "../setup.js";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";
import { Queue, Worker } from "bullmq";
import { queueConnection } from "../../src/infrastructure/queue/connection.js";
import { addAnalyticsJob } from "../../src/infrastructure/queue/analytics.producer.js";

const queueName = `analytics-retry-test-${randomUUID()}`;

const queue = new Queue(queueName, {
  connection: queueConnection,
});

const attempts = new Map();

const worker = new Worker(
  queueName,
  async (job) => {
    const timestamps = attempts.get(job.id) || [];

    timestamps.push(Date.now());
    attempts.set(job.id, timestamps);

    console.log(`${job.data.scenario} - Attempt ${timestamps.length}`);

    if (timestamps.length <= job.data.failures) {
      throw new Error("Simulated temporary failure");
    }

    return { success: true };
  },
  {
    connection: queueConnection,
    concurrency: 1,
  },
);

worker.on("error", (error) => {
  console.error("Worker error:", error.message);
  process.exitCode = 1;
});

queue.on("error", (error) => {
  console.error("Queue error:", error.message);
  process.exitCode = 1;
});

const waitForFinalState = async (job, timeout = 15000) => {
  const start = Date.now();

  while (Date.now() - start < timeout) {
    const state = await job.getState();

    if (state === "completed" || state === "failed") {
      return state;
    }

    await sleep(100);
  }

  throw new Error("Job execution timeout");
};

const runScenario = async (
  scenario,
  failures,
  expectedAttempts,
  expectedState,
) => {
  const eventId = randomUUID();

  const job = await addAnalyticsJob(
    {
      eventId,
      scenario,
      failures,
    },
    queue,
  );

  assert.equal(job.id, eventId);
  assert.equal(job.name, "save-analytics");
  assert.equal(job.opts.attempts, 3);
  assert.equal(job.opts.backoff.type, "exponential");
  assert.equal(job.opts.backoff.delay, 1000);

  const state = await waitForFinalState(job);

  const timestamps = attempts.get(eventId) || [];

  assert.equal(state, expectedState);
  assert.equal(timestamps.length, expectedAttempts);

  if (timestamps.length >= 2) {
    const firstDelay = timestamps[1] - timestamps[0];

    assert.ok(firstDelay >= 900, "First retry too early");

    console.log(`First retry delay: ${firstDelay}ms`);
  }

  if (timestamps.length >= 3) {
    const secondDelay = timestamps[2] - timestamps[1];

    assert.ok(secondDelay >= 1900, "Second retry too early");

    console.log(`Second retry delay: ${secondDelay}ms`);
  }

  console.log(`PASS: ${scenario}`);
};

const test = async () => {
  try {
    await worker.waitUntilReady();

    await runScenario("Immediate success", 0, 1, "completed");

    await runScenario("Success after one retry", 1, 2, "completed");

    await runScenario("Success after two retries", 2, 3, "completed");

    await runScenario("Maximum attempts reached", 3, 3, "failed");

    console.log("All analytics retry scenarios passed");
  } catch (error) {
    console.error("Analytics retry test failed:", error);
    process.exitCode = 1;
  } finally {
    await worker.close();

    try {
      await queue.obliterate({ force: true });
    } finally {
      await queue.close();
    }

    console.log("Test queue cleaned");
  }
};

test().catch((error) => {
  console.error("Test execution failed:", error);
  process.exitCode = 1;
});
