import clsx from "clsx";

type LogoProps = {
  className?: string;
  compact?: boolean;
};

export const Logo = ({ className, compact = false }: LogoProps) => (
  <img
    alt="TaskPilot"
    className={clsx(compact ? "h-10 w-auto" : "h-12 w-auto", className)}
    height={compact ? 40 : 72}
    src="/logo.svg"
    width={compact ? 178 : 320}
  />
);
