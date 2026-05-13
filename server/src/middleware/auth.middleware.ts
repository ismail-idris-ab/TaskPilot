import type { RequestHandler } from "express";

import { AUTH_COOKIE_NAME } from "../config/auth.js";
import type { UserRole } from "../models/user.model.js";
import { ApiError } from "../utils/apiError.js";
import { verifyAuthToken } from "../utils/jwt.js";

export const createProtectMiddleware = (jwtSecret: string): RequestHandler => (req, _res, next) => {
  const token = req.cookies?.[AUTH_COOKIE_NAME] as string | undefined;

  if (!token) {
    next(new ApiError(401, "Authentication required"));
    return;
  }

  try {
    const payload = verifyAuthToken(token, jwtSecret);
    req.user = {
      id: payload.userId,
      role: payload.role
    };
    next();
  } catch {
    next(new ApiError(401, "Authentication required"));
  }
};

export const authorizeRoles =
  (...roles: UserRole[]): RequestHandler =>
  (req, _res, next) => {
    if (!req.user) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!roles.includes(req.user.role)) {
      next(new ApiError(403, "You do not have permission to access this resource"));
      return;
    }

    next();
  };
