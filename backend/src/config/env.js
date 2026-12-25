import dotenv from "dotenv";
import { fileURLToPath } from "node:url";

const environment = process.env.NODE_ENV || "development";

const allowedEnvironments = ["development", "test", "production"];

if (!allowedEnvironments.includes(environment)) {
  throw new Error(`Invalid NODE_ENV: ${environment}`);
}

if (environment !== "production") {
  const filename = environment === "test" ? ".env.test" : ".env";

  const envPath = fileURLToPath(new URL(`../../${filename}`, import.meta.url));

  const result = dotenv.config({
    path: envPath,
    quiet: true,
  });

  if (result.error) {
    throw new Error(`Unable to load ${filename}`, {
      cause: result.error,
    });
  }

  if (result.parsed?.NODE_ENV && result.parsed.NODE_ENV !== environment) {
    throw new Error(`NODE_ENV mismatch in ${filename}`);
  }
}

const requiredVariables = [
  "MONGODB_URI",
  "JWT_SECRET",
  "BASE_URL",
  "REDIS_URL",
  "FRONTEND_URL",
];

const missingVariables = requiredVariables.filter(
  (key) => !process.env[key]?.trim(),
);

if (missingVariables.length > 0) {
  throw new Error(
    `Missing environment variables: ${missingVariables.join(", ")}`,
  );
}

const port = Number(process.env.PORT || 8000);

if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error("PORT must be an integer between 1 and 65535");
}

const validateURL = (key, protocols) => {
  let url;

  try {
    url = new URL(process.env[key]);
  } catch {
    throw new Error(`Invalid URL for ${key}`);
  }

  if (!protocols.includes(url.protocol)) {
    throw new Error(`Invalid protocol for ${key}`);
  }
};

validateURL("BASE_URL", ["http:", "https:"]);
validateURL("FRONTEND_URL", ["http:", "https:"]);
validateURL("REDIS_URL", ["redis:", "rediss:"]);

if (!/^mongodb(\+srv)?:\/\//.test(process.env.MONGODB_URI)) {
  throw new Error("Invalid MONGODB_URI");
}

export const env = Object.freeze({
  PORT: port,
  NODE_ENV: environment,
  MONGODB_URI: process.env.MONGODB_URI,
  BASE_URL: process.env.BASE_URL,
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "7d",
  REDIS_URL: process.env.REDIS_URL,
  FRONTEND_URL: process.env.FRONTEND_URL,
  GOOGLE_CLIENT_ID: process.env.GOOGLE_CLIENT_ID,
  PROXY_SECRET: process.env.PROXY_SECRET,
});
