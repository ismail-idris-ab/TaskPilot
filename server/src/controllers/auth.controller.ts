import type { RequestHandler } from "express";
import { z } from "zod";

import { AUTH_COOKIE_NAME, createAuthCookieOptions, createClearAuthCookieOptions } from "../config/auth.js";
import { User } from "../models/user.model.js";
import { createDefaultWorkspaceForUser } from "../services/workspace.service.js";
import { ApiError } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { signAuthToken } from "../utils/jwt.js";
import { hashPassword, verifyPassword } from "../utils/password.js";

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  email: z.string().trim().email("A valid email is required").toLowerCase(),
  password: z.string().min(8, "Password must be at least 8 characters")
});

export const loginSchema = z.object({
  email: z.string().trim().email("A valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required")
});

type AuthControllerOptions = {
  jwtSecret: string;
  nodeEnv: string;
};

const toSafeUser = (user: {
  _id: unknown;
  name: string;
  email: string;
  role: string;
  avatar?: string | null;
  isEmailVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}) => ({
  id: String(user._id),
  name: user.name,
  email: user.email,
  role: user.role,
  avatar: user.avatar ?? null,
  isEmailVerified: user.isEmailVerified,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt
});

const setJwtCookie = (res: Parameters<RequestHandler>[1], token: string, nodeEnv: string) => {
  res.cookie(AUTH_COOKIE_NAME, token, createAuthCookieOptions(nodeEnv));
};

export const createAuthController = ({ jwtSecret, nodeEnv }: AuthControllerOptions) => ({
  register: asyncHandler(async (req, res) => {
    const existingUser = await User.exists({ email: req.body.email });

    if (existingUser) {
      throw new ApiError(409, "Email is already registered");
    }

    const user = await User.create({
      name: req.body.name,
      email: req.body.email,
      password: await hashPassword(req.body.password),
      role: "owner"
    });
    const workspace = await createDefaultWorkspaceForUser(user);
    const token = signAuthToken({ userId: String(user._id), role: user.role }, jwtSecret);

    setJwtCookie(res, token, nodeEnv);

    return sendSuccess(res, {
      statusCode: 201,
      message: "Registration successful",
      data: {
        user: toSafeUser(user),
        workspace: workspace.workspace,
        membership: workspace.membership
      }
    });
  }),

  login: asyncHandler(async (req, res) => {
    const user = await User.findOne({ email: req.body.email }).select("+password");

    if (!user || !(await verifyPassword(req.body.password, user.password))) {
      throw new ApiError(401, "Invalid email or password");
    }

    const token = signAuthToken({ userId: String(user._id), role: user.role }, jwtSecret);
    setJwtCookie(res, token, nodeEnv);

    return sendSuccess(res, {
      message: "Login successful",
      data: {
        user: toSafeUser(user)
      }
    });
  }),

  logout: asyncHandler(async (_req, res) => {
    res.clearCookie(AUTH_COOKIE_NAME, createClearAuthCookieOptions(nodeEnv));

    return sendSuccess(res, {
      message: "Logout successful",
      data: {
        loggedOut: true
      }
    });
  }),

  me: asyncHandler(async (req, res) => {
    if (!req.user) {
      throw new ApiError(401, "Authentication required");
    }

    const user = await User.findById(req.user.id);

    if (!user) {
      throw new ApiError(401, "Authentication required");
    }

    return sendSuccess(res, {
      message: "Current user fetched successfully",
      data: {
        user: toSafeUser(user)
      }
    });
  })
});
