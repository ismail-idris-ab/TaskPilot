import { createAuthCookieOptions, createClearAuthCookieOptions } from "./auth.js";
import { createCorsOptions } from "./cors.js";

describe("security configuration", () => {
  it("allows only configured production origins", () => {
    const options = createCorsOptions("https://app.taskpilot.com,https://admin.taskpilot.com", "production");
    const origin = options.origin;

    expect(typeof origin).toBe("function");

    const checkOrigin = origin as (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => void;

    checkOrigin("https://app.taskpilot.com", (error, allowed) => {
      expect(error).toBeNull();
      expect(allowed).toBe(true);
    });

    checkOrigin("https://evil.example", (error, allowed) => {
      expect(error).toBeInstanceOf(Error);
      expect(error).toMatchObject({
        statusCode: 403,
        message: "CORS origin not allowed"
      });
      expect(allowed).toBe(false);
    });
  });

  it("allows no-origin production requests for health checks and server-to-server probes", () => {
    const options = createCorsOptions("https://app.taskpilot.com", "production");
    const origin = options.origin as (origin: string | undefined, callback: (error: Error | null, allowed?: boolean) => void) => void;

    origin(undefined, (error, allowed) => {
      expect(error).toBeNull();
      expect(allowed).toBe(true);
    });
  });

  it("uses secure cross-site cookie settings in production", () => {
    expect(createAuthCookieOptions("production")).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "none"
    });
    expect(createClearAuthCookieOptions("production")).toMatchObject({
      httpOnly: true,
      secure: true,
      sameSite: "none"
    });
  });
});
