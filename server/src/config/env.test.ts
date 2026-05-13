import { createEnv } from "./env.js";

describe("createEnv", () => {
  it("normalizes required server configuration", () => {
    const env = createEnv({
      NODE_ENV: "test",
      PORT: "5555",
      CLIENT_URL: "http://localhost:5173",
      MONGODB_URI: "mongodb://127.0.0.1:27017/taskpilot-test",
      JWT_SECRET: "jwt-secret-with-enough-length-for-tests",
      SKIP_DB_CONNECTION: "true"
    });

    expect(env).toMatchObject({
      nodeEnv: "test",
      port: 5555,
      clientUrl: "http://localhost:5173",
      mongoUri: "mongodb://127.0.0.1:27017/taskpilot-test",
      jwtSecret: "jwt-secret-with-enough-length-for-tests",
      skipDbConnection: true
    });
  });

  it("throws a readable error when required configuration is missing", () => {
    expect(() => createEnv({})).toThrow("Invalid environment configuration");
  });

  it("rejects empty CLIENT_URL values", () => {
    expect(() =>
      createEnv({
        NODE_ENV: "test",
        CLIENT_URL: "",
        MONGODB_URI: "mongodb://127.0.0.1:27017/taskpilot-test",
        JWT_SECRET: "jwt-secret-with-enough-length-for-tests"
      })
    ).toThrow("Invalid environment configuration");
  });

  it("requires HTTPS client origins in production", () => {
    expect(() =>
      createEnv({
        NODE_ENV: "production",
        CLIENT_URL: "http://app.taskpilot.com",
        MONGODB_URI: "mongodb://127.0.0.1:27017/taskpilot",
        JWT_SECRET: "jwt-secret-with-enough-length-for-production"
      })
    ).toThrow("Invalid environment configuration");
  });
});
