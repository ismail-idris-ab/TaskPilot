import type { WorkspacePlan } from "../models/workspace.model.js";
import { ApiError } from "./apiError.js";

type LimitedResource = "workspaces" | "activeProjects" | "clients" | "tasks";
type Feature = "clientPortal" | "reports" | "teamMembers" | "advancedReports" | "brandedClientPortal" | "whiteLabel";

type PlanLimits = Record<LimitedResource, number | null> &
  Record<Feature, boolean> & {
    label: string;
    upgradePlan: WorkspacePlan | null;
  };

export const planLimits: Record<WorkspacePlan, PlanLimits> = {
  free: {
    label: "Free",
    upgradePlan: "pro",
    workspaces: 1,
    activeProjects: 2,
    clients: 2,
    tasks: 20,
    clientPortal: false,
    reports: false,
    teamMembers: false,
    advancedReports: false,
    brandedClientPortal: false,
    whiteLabel: false
  },
  pro: {
    label: "Pro",
    upgradePlan: "agency",
    workspaces: null,
    activeProjects: null,
    clients: null,
    tasks: null,
    clientPortal: true,
    reports: true,
    teamMembers: false,
    advancedReports: false,
    brandedClientPortal: false,
    whiteLabel: false
  },
  agency: {
    label: "Agency",
    upgradePlan: "white_label",
    workspaces: null,
    activeProjects: null,
    clients: null,
    tasks: null,
    clientPortal: true,
    reports: true,
    teamMembers: true,
    advancedReports: true,
    brandedClientPortal: true,
    whiteLabel: false
  },
  white_label: {
    label: "White Label",
    upgradePlan: null,
    workspaces: null,
    activeProjects: null,
    clients: null,
    tasks: null,
    clientPortal: true,
    reports: true,
    teamMembers: true,
    advancedReports: true,
    brandedClientPortal: true,
    whiteLabel: true
  }
};

export const normalizePlan = (plan: unknown): WorkspacePlan =>
  typeof plan === "string" && plan in planLimits ? (plan as WorkspacePlan) : "free";

const resourceLabels: Record<LimitedResource, string> = {
  workspaces: "workspaces",
  activeProjects: "active projects",
  clients: "clients",
  tasks: "tasks"
};

const featureLabels: Record<Feature, string> = {
  clientPortal: "client portal access",
  reports: "progress reports",
  teamMembers: "team members",
  advancedReports: "advanced reports",
  brandedClientPortal: "branded client portal",
  whiteLabel: "white label branding"
};

export const getPlanLimits = (plan: WorkspacePlan) => planLimits[plan] ?? planLimits.free;

const planLabel = (plan: WorkspacePlan | null) => (plan ? getPlanLimits(plan).label : "a higher plan");

export const assertPlanLimit = (plan: unknown, resource: LimitedResource, currentCount: number) => {
  const limits = getPlanLimits(normalizePlan(plan));
  const cap = limits[resource];

  if (cap !== null && currentCount >= cap) {
    throw new ApiError(
      402,
      `${limits.label} plan limit reached: ${cap} ${resourceLabels[resource]} included. Upgrade to ${planLabel(
        limits.upgradePlan
      )} to add unlimited ${resourceLabels[resource]}.`
    );
  }
};

export const assertPlanFeature = (plan: unknown, feature: Feature) => {
  const limits = getPlanLimits(normalizePlan(plan));

  if (!limits[feature]) {
    throw new ApiError(
      402,
      `${limits.label} plan does not include ${featureLabels[feature]}. Upgrade to ${planLabel(limits.upgradePlan)} to unlock it.`
    );
  }
};
