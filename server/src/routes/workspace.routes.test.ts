import request from "supertest";

import { app } from "../app.js";
import { AUTH_COOKIE_NAME } from "../config/auth.js";
import { signAuthToken } from "../utils/jwt.js";

const token = signAuthToken(
  {
    userId: "665f1c8f4f1f1f1f1f1f1f1f",
    role: "owner"
  },
  "test-jwt-secret-with-enough-length"
);

describe("workspace routes", () => {
  it("rejects workspace list requests without authentication", async () => {
    const response = await request(app).get("/api/workspaces");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication required"
    });
  });

  it("rejects invalid workspace creation payloads with clean validation errors", async () => {
    const response = await request(app)
      .post("/api/workspaces")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${token}`])
      .send({
        name: ""
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });
});
