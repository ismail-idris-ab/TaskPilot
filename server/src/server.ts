import "dotenv/config";

import { createApp } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { createEnv } from "./config/env.js";

const startServer = async () => {
  const env = createEnv(process.env);

  if (!env.skipDbConnection) {
    await connectDatabase(env.mongoUri);
    console.log("MongoDB connected successfully");
  }

  const app = createApp({
    clientUrl: env.clientUrl,
    nodeEnv: env.nodeEnv,
    jwtSecret: env.jwtSecret
  });

  app.listen(env.port, () => {
    console.log(`TaskPilot API listening on port ${env.port}`);
  });
};

void startServer().catch((error) => {
  console.error("Failed to start TaskPilot API", error);
  process.exit(1);
});
