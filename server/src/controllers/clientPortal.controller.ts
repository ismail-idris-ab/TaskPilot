import { z } from "zod";

import {
  createClientPortalComment,
  createClientPortalInvite,
  getClientPortalByToken
} from "../services/clientPortal.service.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { sendSuccess } from "../utils/apiResponse.js";

export const createClientPortalInviteSchema = z.object({
  workspaceId: z.string().min(1),
  clientId: z.string().min(1),
  email: z.string().email(),
  expiresInDays: z.number().int().min(1).max(90).optional()
});

export const createClientPortalCommentSchema = z.object({
  body: z.string().trim().min(1).max(3000),
  author: z.string().trim().min(1).max(120).optional()
});

export const createInvite = asyncHandler(async (req, res) => {
  const invite = await createClientPortalInvite(String(req.params.projectId), req.user!.id, req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: "Client portal invite created",
    data: {
      invite
    }
  });
});

export const getPortal = asyncHandler(async (req, res) => {
  const portal = await getClientPortalByToken(String(req.params.token));

  sendSuccess(res, {
    data: {
      portal
    }
  });
});

export const createPortalComment = asyncHandler(async (req, res) => {
  const comment = await createClientPortalComment(String(req.params.token), req.body);

  sendSuccess(res, {
    statusCode: 201,
    message: "Feedback sent",
    data: {
      comment
    }
  });
});
