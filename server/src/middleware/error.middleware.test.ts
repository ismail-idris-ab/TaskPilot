import request from "supertest";

import { createApp } from "../app.js";
import { ApiError } from "../utils/apiError.js";

describe("error middleware", () => {
  it("returns clean JSON error responses", async () => {
    const app = createApp({
      registerRoutes: (appInstance) => {
        appInstance.get("/api/error-test", () => {
          throw new ApiError(418, "Clean failure");
        });
      }
    });

    const response = await request(app).get("/api/error-test");

    expect(response.status).toBe(418);
    expect(response.body).toEqual({
      success: false,
      message: "Clean failure"
    });
  });

  it("does not leak unexpected server error details", async () => {
    const app = createApp({
      registerRoutes: (appInstance) => {
        appInstance.get("/api/unexpected-error-test", () => {
          throw new Error("database password is super-secret");
        });
      }
    });

    const response = await request(app).get("/api/unexpected-error-test");

    expect(response.status).toBe(500);
    expect(response.body).toEqual({
      success: false,
      message: "Internal server error"
    });
  });
});
