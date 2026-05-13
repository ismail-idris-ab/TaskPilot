import { Router } from "express";

import {
  createClientPortalCommentSchema,
  createClientPortalInviteSchema,
  createInvite,
  createPortalComment,
  getPortal
} from "../controllers/clientPortal.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { clientPortalRateLimit } from "../middleware/rateLimit.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type ClientPortalRoutesOptions = {
  jwtSecret: string;
};

export const createClientPortalRouter = ({ jwtSecret }: ClientPortalRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.post(
    "/projects/:projectId/client-portal/invite",
    protect,
    validateBody(createClientPortalInviteSchema),
    createInvite
  );
  router.get("/client-portal/:token", clientPortalRateLimit, getPortal);
  router.post(
    "/client-portal/:token/comments",
    clientPortalRateLimit,
    validateBody(createClientPortalCommentSchema),
    createPortalComment
  );

  return router;
};
