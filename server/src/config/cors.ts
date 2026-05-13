import type { CorsOptions } from "cors";

import { ApiError } from "../utils/apiError.js";

const parseAllowedOrigins = (clientUrl: string) =>
  clientUrl
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

export const createCorsOptions = (clientUrl: string, nodeEnv = "development"): CorsOptions => {
  const allowedOrigins = parseAllowedOrigins(clientUrl);

  return {
    origin: (origin, callback) => {
      if (!origin) {
        callback(null, true);
        return;
      }

      if (origin && allowedOrigins.includes(origin)) {
        callback(null, true);
        return;
      }

      callback(new ApiError(403, "CORS origin not allowed"), false);
    },
    credentials: true,
    methods: ["GET", "POST", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    maxAge: 60 * 60
  };
};
