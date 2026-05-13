import type { HTMLAttributes } from "react";

import clsx from "clsx";

export const Card = ({ className, ...props }: HTMLAttributes<HTMLDivElement>) => (
  <div
    className={clsx("rounded-lg border border-slate-200 bg-white shadow-sm shadow-slate-200/60", className)}
    {...props}
  />
);
