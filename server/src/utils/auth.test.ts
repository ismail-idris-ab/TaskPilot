import { signAuthToken, verifyAuthToken } from "./jwt.js";
import { hashPassword, verifyPassword } from "./password.js";

describe("auth utilities", () => {
  it("hashes passwords and verifies only the original password", async () => {
    const hash = await hashPassword("secure-password");

    expect(hash).not.toBe("secure-password");
    await expect(verifyPassword("secure-password", hash)).resolves.toBe(true);
    await expect(verifyPassword("wrong-password", hash)).resolves.toBe(false);
  });

  it("signs and verifies JWT auth payloads", () => {
    const token = signAuthToken({ userId: "user-123", role: "owner" }, "jwt-secret-with-enough-length");

    expect(verifyAuthToken(token, "jwt-secret-with-enough-length")).toMatchObject({
      userId: "user-123",
      role: "owner"
    });
  });
});
