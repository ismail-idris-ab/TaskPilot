import request from "supertest";

import { app } from "./app.js";

describe("app", () => {
  it("returns a health response", async () => {
    const response = await request(app).get("/api/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "TaskPilot API is healthy",
      data: {
        service: "TaskPilot API",
        status: "ok",
        database: "not_checked"
      }
    });
  });

  it("returns clean JSON for missing routes", async () => {
    const response = await request(app).get("/api/missing-route");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Route not found"
    });
  });
});
