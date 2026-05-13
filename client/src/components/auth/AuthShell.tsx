import type { ReactNode } from "react";

import clsx from "clsx";
import { Link } from "react-router-dom";

import { Logo } from "../brand/Logo";
import { Card } from "../ui";

type AuthShellProps = {
  children: ReactNode;
  description: string;
  footer: ReactNode;
  maxWidth?: "md" | "lg";
  title: string;
};

const maxWidthClasses = {
  md: "max-w-md",
  lg: "max-w-lg"
};

export const AuthShell = ({
  children,
  description,
  footer,
  maxWidth = "md",
  title
}: AuthShellProps) => (
  <main className="grid min-h-screen place-items-center bg-purple-50 px-4 py-8 text-slate-950">
    <Card className={clsx("grid w-full gap-7 p-6 sm:p-8", maxWidthClasses[maxWidth])}>
      <div>
        <Link className="inline-flex" to="/">
          <Logo compact />
        </Link>
        <h1 className="mt-3 text-3xl font-black tracking-tight">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">{description}</p>
      </div>

      {children}

      <p className="text-center text-sm text-slate-600">{footer}</p>
    </Card>
  </main>
);

export const AuthFooterLink = ({ children, to }: { children: ReactNode; to: string }) => (
  <Link className="font-black text-purple-700 hover:text-purple-900" to={to}>
    {children}
  </Link>
);
