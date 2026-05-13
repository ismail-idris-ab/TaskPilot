import { Types } from "mongoose";

import { Workspace } from "../models/workspace.model.js";
import { WorkspaceMember } from "../models/workspaceMember.model.js";
import { ApiError } from "../utils/apiError.js";
import { assertPlanLimit } from "../utils/planLimits.js";
import { slugify } from "../utils/slug.js";

type WorkspaceLike = {
  _id: unknown;
  name: string;
  slug: string;
  owner: unknown;
  members?: unknown[];
  plan: string;
  createdAt?: Date;
  updatedAt?: Date;
};

const toMemberPayload = (member: unknown) => {
  if (member && typeof member === "object" && "_id" in member) {
    const value = member as {
      _id: unknown;
      user?: unknown;
      role?: unknown;
      status?: unknown;
      joinedAt?: unknown;
    };

    return {
      id: String(value._id),
      user: value.user ? String(value.user) : undefined,
      role: value.role,
      status: value.status,
      joinedAt: value.joinedAt
    };
  }

  return {
    id: String(member)
  };
};

const toWorkspacePayload = (workspace: WorkspaceLike) => ({
  id: String(workspace._id),
  name: workspace.name,
  slug: workspace.slug,
  owner: String(workspace.owner),
  members: (workspace.members ?? []).map(toMemberPayload),
  plan: workspace.plan,
  createdAt: workspace.createdAt,
  updatedAt: workspace.updatedAt
});

const createUniqueSlug = async (name: string) => {
  const baseSlug = slugify(name) || "workspace";
  let candidate = baseSlug;
  let suffix = 1;

  while (await Workspace.exists({ slug: candidate })) {
    suffix += 1;
    candidate = `${baseSlug}-${suffix}`;
  }

  return candidate;
};

export const createWorkspaceForUser = async (userId: string, name: string) => {
  const ownedWorkspaces = await Workspace.find({
    owner: userId
  }).select("plan");
  const activePlan = ownedWorkspaces.some((workspace) => workspace.plan !== "free") ? "pro" : "free";

  assertPlanLimit(activePlan, "workspaces", ownedWorkspaces.length);

  const workspace = await Workspace.create({
    name,
    slug: await createUniqueSlug(name),
    owner: new Types.ObjectId(userId),
    plan: "free",
    members: []
  });

  const ownerMember = await WorkspaceMember.create({
    workspace: workspace._id,
    user: workspace.owner,
    role: "owner",
    status: "active"
  });

  await Workspace.findByIdAndUpdate(workspace._id, {
    $addToSet: {
      members: ownerMember._id
    }
  });

  return {
    workspace: toWorkspacePayload({
      _id: workspace._id,
      name: String(workspace.name),
      slug: String(workspace.slug),
      owner: workspace.owner,
      members: [ownerMember._id],
      plan: String(workspace.plan),
      createdAt: workspace.createdAt,
      updatedAt: workspace.updatedAt
    }),
    membership: {
      id: String(ownerMember._id),
      role: ownerMember.role,
      status: ownerMember.status,
      joinedAt: ownerMember.joinedAt
    }
  };
};

export const createDefaultWorkspaceForUser = async (user: { _id: unknown; name: string }) => {
  const ownerId = String(user._id);
  return createWorkspaceForUser(ownerId, `${user.name}'s Workspace`);
};

export const listWorkspacesForUser = async (userId: string) => {
  const memberships = await WorkspaceMember.find({
    user: userId,
    status: "active"
  })
    .populate("workspace")
    .sort({ joinedAt: -1 });

  return memberships.map((membership) => ({
    membership: {
      id: String(membership._id),
      role: membership.role,
      status: membership.status,
      joinedAt: membership.joinedAt
    },
    workspace: toWorkspacePayload(membership.workspace as WorkspaceLike)
  }));
};

export const getWorkspaceById = async (workspaceId: string) => {
  const workspace = await Workspace.findById(workspaceId).populate({
    path: "members",
    select: "user role status joinedAt",
    match: {
      status: {
        $ne: "removed"
      }
    }
  });

  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }

  return toWorkspacePayload(workspace as unknown as WorkspaceLike);
};

export const updateWorkspaceName = async (workspaceId: string, name: string) => {
  const workspace = await Workspace.findByIdAndUpdate(
    workspaceId,
    {
      $set: {
        name
      }
    },
    {
      new: true,
      runValidators: true
    }
  );

  if (!workspace) {
    throw new ApiError(404, "Workspace not found");
  }

  return toWorkspacePayload(workspace as unknown as WorkspaceLike);
};

export const removeWorkspaceMember = async (workspaceId: string, memberId: string) => {
  if (!Types.ObjectId.isValid(memberId)) {
    throw new ApiError(400, "Invalid workspace member id");
  }

  const member = await WorkspaceMember.findOne({
    _id: memberId,
    workspace: workspaceId,
    status: {
      $ne: "removed"
    }
  });

  if (!member) {
    throw new ApiError(404, "Workspace member not found");
  }

  if (member.role === "owner") {
    throw new ApiError(400, "Workspace owner cannot be removed");
  }

  member.status = "removed";
  await member.save();
  await Workspace.findByIdAndUpdate(workspaceId, {
    $pull: {
      members: member._id
    }
  });

  return {
    id: String(member._id),
    status: member.status
  };
};
