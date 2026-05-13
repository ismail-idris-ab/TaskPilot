import { forwardRef, type InputHTMLAttributes } from "react";

import clsx from "clsx";

import { FormError } from "./FormError";

type InputProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  label: string;
};

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, error, id, label, ...props }, ref) => {
    const inputId = id ?? props.name;

    return (
      <label className="grid gap-2 text-sm font-bold text-slate-700" htmlFor={inputId}>
        <span>{label}</span>
        <input
          className={clsx(
            "min-h-11 rounded-lg border bg-white px-3 text-base text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-purple-500 focus:ring-4 focus:ring-purple-100",
            error ? "border-red-400" : "border-slate-200",
            className
          )}
          id={inputId}
          ref={ref}
          {...props}
        />
        <FormError message={error} />
      </label>
    );
  }
);

Input.displayName = "Input";
