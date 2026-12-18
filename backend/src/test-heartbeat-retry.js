import dotenv from "dotenv";

dotenv.config({ path: "../.env" });

const { renewLeaseWithRetry } =
  await import("./infrastructure/queue/outbox.publisher.js");

const testHeartbeatRetry = async () => {
  const scenarios = [
    {
      name: "Temporary MongoDB failure",
      renew: (attempt) => {
        if (attempt === 1) {
          throw new Error("Temporary MongoDB error");
        }
        return true;
      },
      expectedSuccess: true,
      expectedOwnershipLost: false,
      expectedAttempts: 2,
    },
    {
      name: "Persistent MongoDB failure",
      renew: () => {
        throw new Error("MongoDB unavailable");
      },
      expectedSuccess: false,
      expectedOwnershipLost: false,
      expectedAttempts: 3,
    },
    {
      name: "Lease ownership lost",
      renew: () => false,
      expectedSuccess: false,
      expectedOwnershipLost: true,
      expectedAttempts: 1,
    },
  ];

  let passed = 0;

  for (const scenario of scenarios) {
    let attempts = 0;

    console.log(`\n--- ${scenario.name} ---`);

    const mockRenewLease = async () => {
      attempts++;
      return scenario.renew(attempts);
    };

    const result = await renewLeaseWithRetry(
      "test-event-id",
      "test-lease-token",
      mockRenewLease,
    );

    console.log("Final Result:", result);
    console.log("Total Attempts:", attempts);

    if (
      result.success === scenario.expectedSuccess &&
      result.ownershipLost === scenario.expectedOwnershipLost &&
      attempts === scenario.expectedAttempts
    ) {
      passed++;
      console.log("TEST PASSED");
    } else {
      console.log("TEST FAILED");
    }
  }

  console.log(`\nTests passed: ${passed}/${scenarios.length}`);

  if (passed !== scenarios.length) {
    process.exitCode = 1;
  }
};

testHeartbeatRetry();
