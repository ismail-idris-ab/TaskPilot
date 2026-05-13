import { Router } from "express";

import { createAuthController, loginSchema, registerSchema } from "../controllers/auth.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { authRateLimit } from "../middleware/rateLimit.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type AuthRoutesOptions = {
  jwtSecret: string;
  nodeEnv: string;
};

export const createAuthRouter = (options: AuthRoutesOptions) => {
  const router = Router();
  const controller = createAuthController(options);
  const protect = createProtectMiddleware(options.jwtSecret);

  router.post("/register", authRateLimit, validateBody(registerSchema), controller.register);
  router.post("/login", authRateLimit, validateBody(loginSchema), controller.login);
  router.post("/logout", controller.logout);
  router.get("/me", protect, controller.me);

  return router;
};
