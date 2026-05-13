import { describe, expect, it } from "vitest";

import { ApiError } from "./apiError.js";
import { assertPlanLimit, getPlanLimits } from "./planLimits.js";

describe("plan limit utility", () => {
  it("defines free plan caps and paid unlimited usage", () => {
    expect(getPlanLimits("free")).toMatchObject({
      workspaces: 1,
      activeProjects: 2,
      clients: 2,
      tasks: 20,
      whiteLabel: false
    });
    expect(getPlanLimits("pro")).toMatchObject({
      activeProjects: null,
      clients: null,
      tasks: null,
      clientPortal: true,
      reports: true
    });
  });

  it("returns a clear upgrade error when a limit is reached", () => {
    expect(() => assertPlanLimit("free", "clients", 2)).toThrow(ApiError);
    expect(() => assertPlanLimit("free", "clients", 2)).toThrow(
      "Free plan limit reached: 2 clients included. Upgrade to Pro to add unlimited clients."
    );
  });
});
