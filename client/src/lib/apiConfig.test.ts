import { describe, expect, it } from "vitest";

import { getApiBaseUrl, getServiceApiBaseUrl, shouldUseDemoApi } from "./apiConfig";

describe("api config", () => {
  it("defaults auth requests to the local API proxy", () => {
    expect(getApiBaseUrl({})).toBe("/api");
  });

  it("uses the deployed API URL without a trailing slash when configured", () => {
    expect(getApiBaseUrl({ VITE_API_BASE_URL: "https://taskpilot-api.onrender.com/api/" })).toBe(
      "https://taskpilot-api.onrender.com/api"
    );
  });

  it("keeps demo services enabled unless explicitly disabled", () => {
    expect(shouldUseDemoApi({})).toBe(true);
    expect(shouldUseDemoApi({ VITE_USE_DEMO_API: "false" })).toBe(false);
  });

  it("points services at the real API when demo mode is disabled", () => {
    expect(
      getServiceApiBaseUrl({
        VITE_API_BASE_URL: "https://taskpilot-api.railway.app/api",
        VITE_USE_DEMO_API: "false"
      })
    ).toBe("https://taskpilot-api.railway.app/api");
  });
});
