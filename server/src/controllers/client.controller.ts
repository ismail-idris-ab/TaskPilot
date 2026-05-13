import { z } from "zod";

import { createClientForUser, listClientsForUser } from "../services/client.service.js";
import { ApiError } from "../utils/apiError.js";
import { sendSuccess } from "../utils/apiResponse.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const createClientSchema = z.object({
  workspaceId: z.string().optional(),
  name: z.string().trim().min(1, "Client name is required").max(120),
  company: z.string().trim().max(160).optional(),
  email: z.string().trim().email("Valid client email is required").max(180).toLowerCase(),
  phone: z.string().trim().max(60).optional(),
  notes: z.string().trim().max(2000).optional()
});

export const listClients = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const clients = await listClientsForUser(req.user.id);

  return sendSuccess(res, {
    message: "Clients fetched successfully",
    data: {
      clients
    }
  });
});

export const createClient = asyncHandler(async (req, res) => {
  if (!req.user) {
    throw new ApiError(401, "Authentication required");
  }

  const client = await createClientForUser(req.user.id, req.body);

  return sendSuccess(res, {
    statusCode: 201,
    message: "Client created successfully",
    data: {
      client
    }
  });
});
