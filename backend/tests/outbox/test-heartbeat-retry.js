import "../setup.js";
import test from "node:test";
import assert from "node:assert/strict";
import { renewLeaseWithRetry } from "../../src/infrastructure/queue/outbox.publisher.js";

const scenarios = [
  {
    name: "Immediate lease renewal",
    renew: () => true,
    expectedSuccess: true,
    expectedOwnershipLost: false,
    expectedAttempts: 1,
  },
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
    name: "Successful renewal after two failures",
    renew: (attempt) => {
      if (attempt < 3) {
        throw new Error("Temporary MongoDB error");
      }

      return true;
    },
    expectedSuccess: true,
    expectedOwnershipLost: false,
    expectedAttempts: 3,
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

for (const scenario of scenarios) {
  test(scenario.name, async () => {
    let attempts = 0;

    const mockRenewLease = async () => {
      attempts++;

      return scenario.renew(attempts);
    };

    const result = await renewLeaseWithRetry(
      "test-event-id",
      "test-lease-token",
      mockRenewLease,
    );

    assert.equal(
      result.success,
      scenario.expectedSuccess,
      "Unexpected renewal result",
    );

    assert.equal(
      result.ownershipLost,
      scenario.expectedOwnershipLost,
      "Unexpected lease ownership status",
    );

    assert.equal(
      attempts,
      scenario.expectedAttempts,
      "Unexpected number of renewal attempts",
    );
  });
}
