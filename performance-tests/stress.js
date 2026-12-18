import http from "k6/http";
import { check } from "k6";

export const options = {
  stages: [
    { duration: "10s", target: 10 },
    { duration: "15s", target: 25 },
    { duration: "15s", target: 50 },
    { duration: "15s", target: 75 },
    { duration: "15s", target: 100 },
    { duration: "15s", target: 100 },
    { duration: "15s", target: 10 },
    { duration: "10s", target: 0 },
  ],

  discardResponseBodies: true,

  summaryTrendStats: ["avg", "min", "med", "max", "p(90)", "p(95)", "p(99)"],

  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<200"],
    checks: ["rate==1"],
  },
};

export default function () {
  const response = http.get("http://localhost:8000/health", {
    timeout: "5s",
  });

  check(response, {
    "status is 200": (res) => res.status === 200,
  });
}
