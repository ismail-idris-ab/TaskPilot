import request from "supertest";

import { app } from "../app.js";
import { AUTH_COOKIE_NAME } from "../config/auth.js";
import { signAuthToken } from "../utils/jwt.js";

const token = signAuthToken(
  {
    userId: "665f1c8f4f1f1f1f1f1f1f",
    role: "owner"
  },
  "test-jwt-secret-with-enough-length"
);

describe("attachment routes", () => {
  it("rejects task attachment list requests without authentication", async () => {
    const response = await request(app).get("/api/tasks/665f1c8f4f1f1f1f1f1f1f10/attachments");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      success: false,
      message: "Authentication required"
    });
  });

  it("rejects unsupported attachment file types", async () => {
    const response = await request(app)
      .post("/api/tasks/665f1c8f4f1f1f1f1f1f1f10/attachments")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${token}`])
      .attach("file", Buffer.from("bad"), {
        contentType: "application/x-msdownload",
        filename: "malware.exe"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("File type is not allowed");
  });

  it("rejects suspicious attachment filenames even when the final extension looks safe", async () => {
    const response = await request(app)
      .post("/api/tasks/665f1c8f4f1f1f1f1f1f1f10/attachments")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${token}`])
      .attach("file", Buffer.from("fake image"), {
        contentType: "image/jpeg",
        filename: "invoice.exe.jpg"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("File name is not allowed");
  });

  it("rejects archive uploads because their contents cannot be safely inspected", async () => {
    const response = await request(app)
      .post("/api/tasks/665f1c8f4f1f1f1f1f1f1f10/attachments")
      .set("Cookie", [`${AUTH_COOKIE_NAME}=${token}`])
      .attach("file", Buffer.from("zip data"), {
        contentType: "application/zip",
        filename: "project-files.zip"
      });

    expect(response.status).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("File type is not allowed");
  });
});
