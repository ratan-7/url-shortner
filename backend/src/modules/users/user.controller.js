import {
  registerUser,
  loginUser,
  getCurrentUser,
  googleLoginUser,
} from "./user.service.js";
import { env } from "../../config/env.js";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const setAuthCookie = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/api/v1",
  });
};

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password are required",
      });
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Name, email and password must be strings",
      });
    }

    if (name.trim().length < 2 || name.trim().length > 50) {
      return res.status(400).json({
        success: false,
        message: "Name must be between 2 and 50 characters",
      });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters",
      });
    }

    const result = await registerUser({
      name,
      email,
      password,
    });

    setAuthCookie(res, result.token);

    return res.status(201).json({
      success: true,
      message: "Registration successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    if (error.message === "Email already registered" || error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Email already registered",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: "Invalid registration data",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required",
      });
    }

    if (typeof email !== "string" || typeof password !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email and password must be strings",
      });
    }

    if (!EMAIL_REGEX.test(email.trim())) {
      return res.status(400).json({
        success: false,
        message: "Invalid email format",
      });
    }

    const result = await loginUser({ email, password });

    setAuthCookie(res, result.token);

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: result.user,
      },
    });
  } catch (error) {
    const statusCode =
      error.message === "Invalid email or password" ? 401 : 500;

    return res.status(statusCode).json({
      success: false,
      message: statusCode === 500 ? "Internal server error" : error.message,
    });
  }
};

const googleLogin = async (req, res) => {
  const { credential } = req.body ?? {};

  const result = await googleLoginUser(credential);

  setAuthCookie(res, result.token);

  return res.status(200).json({
    success: true,
    message: "Google login successful",
    data: {
      user: result.user,
    },
  });
};

const getMe = async (req, res) => {
  const user = await getCurrentUser(req.user.userId);

  if (!user) {
    return res.status(401).json({
      success: false,
      message: "User no longer exists",
    });
  }

  return res.status(200).json({
    success: true,
    data: { user },
  });
};

const getSession = async (req, res) => {
  res.set("Cache-Control", "no-store");

  if (!req.user) {
    return res.status(200).json({
      success: true,
      data: {
        user: null,
      },
    });
  }

  return getMe(req, res);
};

const logout = (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api/v1",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export { register, login, getMe, getSession, logout, googleLogin };
