import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  vus: 10,
  duration: "30s",

  summaryTrendStats: ["avg", "min", "med", "max", "p(95)", "p(99)"],

  thresholds: {
    http_req_failed: ["rate<0.01"],
    http_req_duration: ["p(95)<200"],
    checks: ["rate==1"],
  },
};

export default function () {
  const response = http.get("http://localhost:8000/health");

  check(response, {
    "status is 200": (res) => res.status === 200,
  });

  sleep(1);
}
