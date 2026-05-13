import { Router } from "express";

import { createProject, createProjectSchema, getProject, listProjects } from "../controllers/project.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";
import { validateBody } from "../middleware/validate.middleware.js";

type ProjectRoutesOptions = {
  jwtSecret: string;
};

export const createProjectRouter = ({ jwtSecret }: ProjectRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/", protect, listProjects);
  router.post("/", protect, validateBody(createProjectSchema), createProject);
  router.get("/:projectId", protect, getProject);

  return router;
};
