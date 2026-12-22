import { OAuth2Client } from "google-auth-library";
import { env } from "../../config/env.js";
import AppError from "../../utils/AppError.js";

const client = new OAuth2Client(env.GOOGLE_CLIENT_ID);

const verifyGoogleToken = async (credential) => {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new Error("Google Client ID is not configured");
  }

  if (typeof credential !== "string" || !credential.trim()) {
    throw new AppError("Google credential is required", 400);
  }

  let ticket;

  try {
    ticket = await client.verifyIdToken({
      idToken: credential,
      audience: env.GOOGLE_CLIENT_ID,
    });
  } catch (error) {
    if (error.code || error.response) {
      throw new AppError("Google authentication unavailable", 503);
    }

    throw new AppError("Invalid or expired Google token", 401);
  }

  const payload = ticket.getPayload();

  if (!payload?.sub || !payload.email || payload.email_verified !== true) {
    throw new AppError("Google account verification failed", 401);
  }

  return {
    googleId: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name: payload.name,
  };
};

export { verifyGoogleToken };
