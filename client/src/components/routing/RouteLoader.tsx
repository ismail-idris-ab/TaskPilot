import { Loader } from "../ui";

type RouteLoaderProps = {
  label: string;
};

export const RouteLoader = ({ label }: RouteLoaderProps) => (
  <main className="grid min-h-screen place-items-center bg-slate-50">
    <Loader label={label} />
  </main>
);
