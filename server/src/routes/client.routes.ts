import { Router } from "express";

import { createClient, createClientSchema, listClients } from "../controllers/client.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type ClientRoutesOptions = {
  jwtSecret: string;
};

export const createClientRouter = ({ jwtSecret }: ClientRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/", protect, listClients);
  router.post("/", protect, validateBody(createClientSchema), createClient);

  return router;
};
