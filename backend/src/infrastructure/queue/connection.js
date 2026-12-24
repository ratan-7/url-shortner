import { isIP } from "node:net";
import { env } from "../../config/env.js";

const redisURL = new URL(env.REDIS_URL);

const host = redisURL.hostname.replace(/^\[|\]$/g, "");

const dbPath = redisURL.pathname.slice(1);

if (dbPath && !/^\d+$/.test(dbPath)) {
  throw new Error("Invalid Redis database index");
}

const queueConnection = {
  host,
  port: Number(redisURL.port || 6379),
  db: Number(dbPath || 0),
  maxRetriesPerRequest: null,

  ...(redisURL.username && {
    username: decodeURIComponent(redisURL.username),
  }),

  ...(redisURL.password && {
    password: decodeURIComponent(redisURL.password),
  }),

  ...(redisURL.protocol === "rediss:" && {
    tls: isIP(host) ? {} : { servername: host },
  }),
};

export { queueConnection };
