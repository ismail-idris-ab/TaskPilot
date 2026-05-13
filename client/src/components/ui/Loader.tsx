import clsx from "clsx";

type LoaderProps = {
  className?: string;
  label?: string;
};

export const Loader = ({ className, label = "Loading" }: LoaderProps) => (
  <div className={clsx("flex items-center justify-center gap-3 text-sm font-bold text-purple-700", className)}>
    <span className="h-5 w-5 animate-spin rounded-full border-2 border-purple-200 border-t-purple-700" />
    <span>{label}</span>
  </div>
);
