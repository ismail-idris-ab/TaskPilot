import jwt from "jsonwebtoken";

import type { UserRole } from "../models/user.model.js";

export type AuthTokenPayload = {
  userId: string;
  role: UserRole;
};

export const signAuthToken = (payload: AuthTokenPayload, secret: string): string =>
  jwt.sign(payload, secret, {
    expiresIn: "7d"
  });

export const verifyAuthToken = (token: string, secret: string): AuthTokenPayload => {
  const payload = jwt.verify(token, secret) as AuthTokenPayload;

  if (!payload.userId || !payload.role) {
    throw new Error("Invalid auth token");
  }

  return payload;
};
