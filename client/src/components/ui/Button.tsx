import type { ButtonHTMLAttributes } from "react";

import clsx from "clsx";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  isLoading?: boolean;
  variant?: "primary" | "secondary" | "ghost";
};

const variants = {
  primary: "bg-purple-700 text-white shadow-sm shadow-purple-200 hover:bg-purple-800",
  secondary: "border border-purple-200 bg-white text-purple-800 hover:bg-purple-50",
  ghost: "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
};

export const Button = ({
  children,
  className,
  disabled,
  isLoading = false,
  type = "button",
  variant = "primary",
  ...props
}: ButtonProps) => (
  <button
    className={clsx(
      "inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-bold transition focus:outline-none focus:ring-2 focus:ring-purple-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60",
      variants[variant],
      className
    )}
    disabled={disabled || isLoading}
    type={type}
    {...props}
  >
    {isLoading ? "Please wait" : children}
  </button>
);
