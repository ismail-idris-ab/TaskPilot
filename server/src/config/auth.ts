import type { CookieOptions } from "express";

export const AUTH_COOKIE_NAME = "taskpilot_token";

const sameSiteForEnv = (nodeEnv: string): CookieOptions["sameSite"] => (nodeEnv === "production" ? "none" : "lax");

export const createAuthCookieOptions = (nodeEnv: string): CookieOptions => ({
  httpOnly: true,
  secure: nodeEnv === "production",
  sameSite: sameSiteForEnv(nodeEnv),
  path: "/",
  priority: "high",
  maxAge: 7 * 24 * 60 * 60 * 1000
});

export const createClearAuthCookieOptions = (nodeEnv: string): CookieOptions => ({
  httpOnly: true,
  secure: nodeEnv === "production",
  sameSite: sameSiteForEnv(nodeEnv),
  path: "/",
  priority: "high"
});
