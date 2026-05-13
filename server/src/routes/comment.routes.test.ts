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

describe("comment routes", () => {
  it("rejects task comments without authentication", async () => {
    const response = await request(app).get("/api/tasks/665f1c8f4f1f1f1f1f1f1f10/comments");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication required"
    });
  });

  it("rejects invalid comment creation payloads with clean validation errors", async () => {
    const response = await request(app)
      .post("/api/tasks/665f1c8f4f1f1f1f1f1f1f10/comments")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${token}`])
      .send({
        body: "",
        type: "email"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Validation failed");
  });
});
