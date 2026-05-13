import type { ErrorRequestHandler } from "express";
import { MulterError } from "multer";
import { ZodError } from "zod";

import { ApiError } from "../utils/apiError.js";
import { sendError } from "../utils/apiResponse.js";

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  if (error instanceof ZodError) {
    return sendError(res, {
      statusCode: 400,
      message: "Validation failed",
      errors: error.flatten()
    });
  }

  if (error instanceof ApiError) {
    return sendError(res, {
      statusCode: error.statusCode,
      message: error.message
    });
  }

  if (error instanceof MulterError) {
    return sendError(res, {
      statusCode: 400,
      message: error.code === "LIMIT_FILE_SIZE" ? "File size exceeds the allowed limit" : "File upload failed"
    });
  }

  return sendError(res, {
    statusCode: 500,
    message: "Internal server error"
  });
};
