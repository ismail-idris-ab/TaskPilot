import type { PlanKey } from "../types/domain";

export type PlanDefinition = {
  key: PlanKey;
  name: string;
  price: string;
  description: string;
  cta: string;
  highlighted?: boolean;
  limits: string[];
  features: string[];
};

export const planDefinitions: PlanDefinition[] = [
  {
    key: "free",
    name: "Free",
    price: "$0",
    description: "For solo developers validating TaskPilot with a small client workload.",
    cta: "Start Free",
    limits: ["1 workspace", "2 active projects", "2 clients", "20 tasks"],
    features: ["Basic dashboard", "Kanban task board", "No white label"]
  },
  {
    key: "pro",
    name: "Pro",
    price: "$9",
    description: "For freelancers who need unlimited delivery capacity and client-ready updates.",
    cta: "Upgrade placeholder",
    highlighted: true,
    limits: ["Unlimited projects", "Unlimited clients", "Unlimited tasks"],
    features: ["Client portal", "Reports", "Priority project visibility"]
  },
  {
    key: "agency",
    name: "Agency",
    price: "$29",
    description: "For small teams managing several clients and collaborators at once.",
    cta: "Upgrade placeholder",
    limits: ["Everything in Pro", "Team members", "Advanced reports"],
    features: ["Branded client portal", "Workspace roles", "Agency delivery workflows"]
  },
  {
    key: "white_label",
    name: "White Label",
    price: "$99",
    description: "For agencies that want the client experience to feel fully owned.",
    cta: "Upgrade placeholder",
    limits: ["Everything in Agency", "Custom logo", "Custom domain placeholder"],
    features: ["Remove TaskPilot branding from client portal", "White-label controls", "Premium client presentation"]
  }
];

export const planLimitMessages = {
  workspaces: "Free plan limit reached: 1 workspace included. Upgrade to Pro to add unlimited workspaces.",
  activeProjects: "Free plan limit reached: 2 active projects included. Upgrade to Pro to add unlimited active projects.",
  clients: "Free plan limit reached: 2 clients included. Upgrade to Pro to add unlimited clients.",
  tasks: "Free plan limit reached: 20 tasks included. Upgrade to Pro to add unlimited tasks.",
  clientPortal: "Free plan does not include client portal access. Upgrade to Pro to unlock it.",
  reports: "Free plan does not include progress reports. Upgrade to Pro to unlock it."
};
