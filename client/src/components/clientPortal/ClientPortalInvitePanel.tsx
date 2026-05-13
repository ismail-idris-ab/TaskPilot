import { useMutation, useQuery } from "@tanstack/react-query";
import { ExternalLink, Link2 } from "lucide-react";
import { Link } from "react-router-dom";

import { clientPortalService } from "../../services/clientPortal.service";
import { clientsService } from "../../services/clients.service";
import type { ClientPortalInvite, Project } from "../../types/domain";
import { Button, Card } from "../ui";

export const ClientPortalInvitePanel = ({ project }: { project: Project }) => {
  const clientsQuery = useQuery({
    queryKey: ["clients"],
    queryFn: clientsService.list
  });
  const client = clientsQuery.data?.find((item) => item.id === project.clientId);

  const createInvite = useMutation({
    mutationFn: () =>
      clientPortalService.createInvite(project.id, {
        workspaceId: "workspace-northstar",
        clientId: project.clientId,
        email: client?.email ?? "client@taskpilot.test",
        expiresInDays: 14
      })
  });

  const invite = createInvite.data as ClientPortalInvite | undefined;
  const portalPath = invite ? `/client-portal/${invite.token}` : "";

  return (
    <Card className="grid gap-4 p-5">
      <div className="flex items-start gap-3">
        <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-teal-700 text-white">
          <Link2 aria-hidden="true" size={18} />
        </div>
        <div>
          <h2 className="text-xl font-black text-slate-950">Client portal</h2>
          <p className="mt-1 text-sm font-semibold leading-6 text-slate-600">
            Share a focused project status page with {project.clientName}. Clients can review progress and leave feedback
            without dashboard access.
          </p>
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button
          className="bg-teal-700 hover:bg-teal-800"
          isLoading={createInvite.isPending}
          onClick={() => createInvite.mutate()}
        >
          Generate client portal link
        </Button>
        {invite ? (
          <Link
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-teal-200 bg-white px-4 text-sm font-black text-teal-800 transition hover:bg-teal-50"
            to={portalPath}
          >
            Open client portal
            <ExternalLink aria-hidden="true" size={16} />
          </Link>
        ) : null}
      </div>
      {createInvite.isError ? <p className="text-sm font-bold text-red-600">Portal link could not be created.</p> : null}
      {invite ? (
        <p className="break-all rounded-lg bg-slate-50 p-3 text-xs font-bold text-slate-500">{portalPath}</p>
      ) : null}
    </Card>
  );
};
