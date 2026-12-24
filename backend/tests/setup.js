import { env } from "../src/config/env.js";

if (env.NODE_ENV !== "test") {
  throw new Error("Tests must run with NODE_ENV=test");
}

const expectedMongoURI =
  "mongodb://127.0.0.1:27018/url_shortener_test?replicaSet=rs0&directConnection=true";

const expectedRedisURL = "redis://127.0.0.1:6380";

if (env.MONGODB_URI !== expectedMongoURI) {
  throw new Error("Tests must use the isolated MongoDB instance");
}

if (env.REDIS_URL !== expectedRedisURL) {
  throw new Error("Tests must use the isolated Redis instance");
}

console.log("Test environment verified successfully");
