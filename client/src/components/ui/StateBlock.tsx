import type { ReactNode } from "react";

type StateBlockProps = {
  title: string;
  description: string;
  action?: ReactNode;
};

export const StateBlock = ({ action, description, title }: StateBlockProps) => (
  <div className="grid place-items-center rounded-lg border border-dashed border-slate-300 bg-white p-8 text-center">
    <div className="max-w-md">
      <h2 className="text-xl font-black text-slate-950">{title}</h2>
      <p className="mt-2 text-sm font-medium leading-6 text-slate-600">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  </div>
);
