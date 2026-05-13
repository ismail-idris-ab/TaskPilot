import type { Response } from "express";

type SuccessResponseOptions<T> = {
  statusCode?: number;
  message?: string;
  data?: T;
};

export const sendSuccess = <T>(res: Response, options: SuccessResponseOptions<T> = {}) => {
  const { statusCode = 200, message = "Success", data = null } = options;

  return res.status(statusCode).json({
    success: true,
    message,
    data
  });
};

export const sendError = (
  res: Response,
  {
    statusCode = 500,
    message = "Internal server error",
    errors
  }: {
    statusCode?: number;
    message?: string;
    errors?: unknown;
  }
) => {
  const payload: {
    success: false;
    message: string;
    errors?: unknown;
  } = {
    success: false,
    message
  };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
};
