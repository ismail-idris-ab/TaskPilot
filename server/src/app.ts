import cookieParser from "cookie-parser";
import cors from "cors";
import express, { type Express } from "express";
import helmet from "helmet";
import morgan from "morgan";

import { createCorsOptions } from "./config/cors.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { notFoundHandler } from "./middleware/notFound.middleware.js";
import { apiRateLimit } from "./middleware/rateLimit.middleware.js";
import { createAuthRouter } from "./routes/auth.routes.js";
import { createAttachmentRouter } from "./routes/attachment.routes.js";
import { createClientPortalRouter } from "./routes/clientPortal.routes.js";
import { createClientRouter } from "./routes/client.routes.js";
import { createProjectRouter } from "./routes/project.routes.js";
import { createCommentRouter } from "./routes/comment.routes.js";
import { createNotificationRouter } from "./routes/notification.routes.js";
import { createProjectReportRouter } from "./routes/projectReport.routes.js";
import { createTaskRouter } from "./routes/task.routes.js";
import { createWorkspaceRouter } from "./routes/workspace.routes.js";
import { sendSuccess } from "./utils/apiResponse.js";

type CreateAppOptions = {
  clientUrl?: string;
  nodeEnv?: string;
  jwtSecret?: string;
  registerRoutes?: (app: Express) => void;
};

export const createApp = (options: CreateAppOptions = {}) => {
  const app = express();
  const clientUrl = options.clientUrl ?? "http://localhost:5173";
  const nodeEnv = options.nodeEnv ?? "test";
  const jwtSecret = options.jwtSecret ?? "test-jwt-secret-with-enough-length";

  app.use(helmet());
  app.use(cors(createCorsOptions(clientUrl, nodeEnv)));
  if (nodeEnv !== "test") {
    app.use(morgan(nodeEnv === "production" ? "combined" : "dev"));
  }
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true }));
  app.use(cookieParser());
  app.use("/api", apiRateLimit);

  app.get("/api/health", (_req, res) => {
    sendSuccess(res, {
      message: "TaskPilot API is healthy",
      data: {
        service: "TaskPilot API",
        status: "ok",
        database: "not_checked"
      }
    });
  });

  app.use(
    "/api/auth",
    createAuthRouter({
      jwtSecret,
      nodeEnv
    })
  );
  app.use(
    "/api/workspaces",
    createWorkspaceRouter({
      jwtSecret
    })
  );
  app.use(
    "/api/clients",
    createClientRouter({
      jwtSecret
    })
  );
  app.use(
    "/api/projects",
    createProjectRouter({
      jwtSecret
    })
  );
  app.use(
    "/api",
    createAttachmentRouter({
      jwtSecret
    })
  );
  app.use(
    "/api",
    createClientPortalRouter({
      jwtSecret
    })
  );
  app.use(
    "/api",
    createCommentRouter({
      jwtSecret
    })
  );
  app.use(
    "/api",
    createNotificationRouter({
      jwtSecret
    })
  );
  app.use(
    "/api",
    createProjectReportRouter({
      jwtSecret
    })
  );
  app.use(
    "/api",
    createTaskRouter({
      jwtSecret
    })
  );

  options.registerRoutes?.(app);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
};

export const app = createApp();
