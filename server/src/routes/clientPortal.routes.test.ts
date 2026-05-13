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

describe("client portal routes", () => {
  it("protects client portal invite creation", async () => {
    const response = await request(app).post("/api/projects/665f1c8f4f1f1f1f1f1f1f10/client-portal/invite");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication required"
    });
  });

  it("rejects invalid invite creation payloads with clean validation errors", async () => {
    const response = await request(app)
      .post("/api/projects/665f1c8f4f1f1f1f1f1f1f10/client-portal/invite")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${token}`])
      .send({
        email: "not-an-email",
        workspaceId: "",
        clientId: ""
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });

  it("rejects unknown public portal tokens", async () => {
    const response = await request(app).get("/api/client-portal/unknown-token");

    expect(response.status).toBe(404);
    expect(response.body).toEqual({
      success: false,
      message: "Client portal invite not found"
    });
  });
});
