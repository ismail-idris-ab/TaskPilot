import { Router } from "express";

import { getReportForProject } from "../controllers/projectReport.controller.js";
import { createProtectMiddleware } from "../middleware/auth.middleware.js";

type ProjectReportRoutesOptions = {
  jwtSecret: string;
};

export const createProjectReportRouter = ({ jwtSecret }: ProjectReportRoutesOptions) => {
  const router = Router();
  const protect = createProtectMiddleware(jwtSecret);

  router.get("/projects/:projectId/report", protect, getReportForProject);

  return router;
};
