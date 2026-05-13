import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, X } from "lucide-react";

import { Button, Card, StateBlock } from "../../components/ui";
import { getErrorMessage } from "../../lib/errors";
import { clientsService } from "../../services/clients.service";

export const ClientsPage = () => {
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();
  const clientsQuery = useQuery({ queryKey: ["clients"], queryFn: clientsService.list });
  const createClient = useMutation({
    mutationFn: clientsService.create,
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["clients"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboard"] });
      setIsOpen(false);
    }
  });
  const clients = clientsQuery.data ?? [];

  return (
    <div className="grid gap-6">
      <header className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Clients</p>
          <h1 className="mt-2 text-4xl font-black text-slate-950">Client directory</h1>
          <p className="mt-2 text-sm font-semibold text-slate-600">Manage contacts tied to your project pipeline.</p>
        </div>
        <Button className="gap-2 bg-teal-700 hover:bg-teal-800" onClick={() => setIsOpen(true)}>
          <Plus size={18} />
          New client
        </Button>
      </header>

      {clientsQuery.isLoading ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div className="h-40 animate-pulse rounded-lg bg-slate-200" key={item} />
          ))}
        </div>
      ) : clientsQuery.isError ? (
        <StateBlock title="Clients could not load" description="Check your connection and try again." />
      ) : clients.length ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {clients.map((client) => (
            <Card className="p-5" key={client.id}>
              <h2 className="text-xl font-black text-slate-950">{client.name}</h2>
              <p className="mt-1 text-sm font-bold text-slate-500">{client.company}</p>
              <p className="mt-4 text-sm font-semibold text-slate-700">{client.email}</p>
              {client.notes ? <p className="mt-3 text-sm leading-6 text-slate-500">{client.notes}</p> : null}
            </Card>
          ))}
        </div>
      ) : (
        <StateBlock
          title="No clients yet"
          description="Create a client record before starting project work."
          action={<Button onClick={() => setIsOpen(true)}>New client</Button>}
        />
      )}

      {isOpen ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-slate-950/40 p-4">
          <form
            className="grid w-full max-w-xl gap-4 rounded-lg bg-white p-5 shadow-2xl"
            onSubmit={(event) => {
              event.preventDefault();
              const formData = new FormData(event.currentTarget);
              createClient.mutate({
                name: String(formData.get("name") ?? ""),
                company: String(formData.get("company") ?? ""),
                email: String(formData.get("email") ?? ""),
                phone: String(formData.get("phone") ?? ""),
                notes: String(formData.get("notes") ?? "")
              });
            }}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-black uppercase tracking-wide text-teal-700">Create client</p>
                <h2 className="mt-1 text-2xl font-black text-slate-950">New client</h2>
              </div>
              <button aria-label="Close client modal" className="rounded-lg p-2 hover:bg-slate-100" onClick={() => setIsOpen(false)} type="button">
                <X size={18} />
              </button>
            </div>
            <label className="grid gap-2 text-sm font-black text-slate-700">
              Client name
              <input className="min-h-11 rounded-lg border border-slate-200 px-3" name="name" required />
            </label>
            <label className="grid gap-2 text-sm font-black text-slate-700">
              Company
              <input className="min-h-11 rounded-lg border border-slate-200 px-3" name="company" required />
            </label>
            <label className="grid gap-2 text-sm font-black text-slate-700">
              Email
              <input className="min-h-11 rounded-lg border border-slate-200 px-3" name="email" required type="email" />
            </label>
            <label className="grid gap-2 text-sm font-black text-slate-700">
              Notes
              <textarea className="min-h-24 rounded-lg border border-slate-200 p-3" name="notes" />
            </label>
            {createClient.isError ? (
              <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm font-bold text-amber-800">
                {getErrorMessage(createClient.error, "Client could not be created.")}
              </p>
            ) : null}
            <Button className="bg-teal-700 hover:bg-teal-800" isLoading={createClient.isPending} type="submit">
              Create client
            </Button>
          </form>
        </div>
      ) : null}
    </div>
  );
};
