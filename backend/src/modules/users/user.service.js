import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "./user.model.js";
import { verifyGoogleToken } from "./googleAuth.service.js";
import AppError from "../../utils/AppError.js";

const generateAuthResponse = (user) => {
  const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || "7d",
  });

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

const registerUser = async ({ name, email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const existingUser = await User.findOne({
    email: normalizedEmail,
  });

  if (existingUser) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await User.create({
    name,
    email: normalizedEmail,
    password: hashedPassword,
  });

  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
};

const loginUser = async ({ email, password }) => {
  const normalizedEmail = email.trim().toLowerCase();

  const user = await User.findOne({
    email: normalizedEmail,
  }).select("+password");

  if (!user || !user.password) {
    throw new Error("Invalid email or password");
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    throw new Error("Invalid email or password");
  }

  return generateAuthResponse(user);

  return {
    user: {
      id: user._id,
      name: user.name,
      email: user.email,
    },
    token,
  };
};

const getCurrentUser = async (userId) => {
  const user = await User.findById(userId).select("name email");

  if (!user) {
    return null;
  }

  return {
    id: user._id,
    name: user.name,
    email: user.email,
  };
};

const googleLoginUser = async (credential) => {
  const { googleId, email, name } = await verifyGoogleToken(credential);

  let user = await User.findOne({ googleId });

  if (user) {
    return generateAuthResponse(user);
  }

  const existingUser = await User.findOne({ email });

  if (existingUser) {
    throw new AppError(
      "Email already registered. Please use your existing login method",
      409,
    );
  }

  try {
    const displayName = name?.trim() || "";

    user = await User.create({
      googleId,
      email,
      name: displayName.length >= 2 ? displayName.slice(0, 50) : "Google User",
    });
  } catch (error) {
    if (error.code === 11000) {
      const concurrentUser = await User.findOne({ googleId });

      if (concurrentUser) {
        return generateAuthResponse(concurrentUser);
      }

      throw new AppError(
        "Email already registered. Please use your existing login method",
        409,
      );
    }

    throw error;
  }

  return generateAuthResponse(user);
};

export { registerUser, loginUser, getCurrentUser, googleLoginUser };
