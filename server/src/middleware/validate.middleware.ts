import type { RequestHandler } from "express";
import type { ZodSchema } from "zod";

import { sanitizeInput } from "../utils/sanitize.js";

export const validateBody =
  <T>(schema: ZodSchema<T>): RequestHandler =>
  (req, _res, next) => {
    const result = schema.safeParse(sanitizeInput(req.body));

    if (!result.success) {
      next(result.error);
      return;
    }

    req.body = result.data;
    next();
  };
