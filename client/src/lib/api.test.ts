import { describe, expect, it } from "vitest";

import { api } from "./api";

describe("api client", () => {
  it("targets the server API prefix used by the backend routes", () => {
    expect(api.defaults.baseURL).toBe("/api");
  });

  it("includes credentials for cookie-based auth", () => {
    expect(api.defaults.withCredentials).toBe(true);
  });
});
