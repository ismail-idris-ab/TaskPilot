import { BadgeCheck, CreditCard, ShieldCheck } from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "../components/brand/Logo";
import { planDefinitions } from "../lib/plans";

export const PricingPage = () => (
  <main className="min-h-screen bg-white text-slate-950">
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link className="flex items-center gap-2" to="/">
          <Logo compact />
        </Link>
        <div className="flex items-center gap-2">
          <Link className="rounded-lg px-3 py-2 text-sm font-black text-slate-600 hover:bg-slate-100" to="/login">
            Sign in
          </Link>
          <Link className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-black text-white hover:bg-teal-800" to="/register">
            Start Free
          </Link>
        </div>
      </div>
    </nav>

    <section className="border-b border-slate-200 bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-4xl">
          <p className="text-sm font-black uppercase tracking-wide text-teal-700">Pricing</p>
          <h1 className="mt-3 text-5xl font-black leading-tight text-slate-950">
            Choose the plan that fits your client workload
          </h1>
          <p className="mt-5 max-w-3xl text-lg font-semibold leading-8 text-slate-600">
            Start lean on Free, then unlock unlimited clients, projects, reports, and branded client delivery when the business needs it.
          </p>
        </div>
      </div>
    </section>

    <section className="px-5 py-12">
      <div className="mx-auto grid max-w-7xl gap-4 lg:grid-cols-4">
        {planDefinitions.map((plan) => (
          <article
            className={[
              "grid rounded-lg border bg-white p-6 shadow-sm",
              plan.highlighted ? "border-teal-300 shadow-teal-100 ring-2 ring-teal-100" : "border-slate-200 shadow-slate-200/60"
            ].join(" ")}
            key={plan.key}
          >
            {plan.highlighted ? (
              <span className="w-fit rounded-full bg-teal-50 px-3 py-1 text-xs font-black text-teal-800">Best next step</span>
            ) : null}
            <h2 className="mt-4 text-2xl font-black text-slate-950">{plan.name}</h2>
            <div className="mt-4 flex items-end gap-1">
              <strong className="text-4xl font-black">{plan.price}</strong>
              <span className="pb-1 text-sm font-bold text-slate-500">/month</span>
            </div>
            <p className="mt-4 min-h-24 text-sm font-semibold leading-6 text-slate-600">{plan.description}</p>
            <Link
              className={[
                "mt-6 inline-flex min-h-11 items-center justify-center rounded-lg px-4 text-sm font-black transition",
                plan.key === "free" ? "bg-slate-950 text-white hover:bg-slate-800" : "bg-teal-700 text-white hover:bg-teal-800"
              ].join(" ")}
              to={plan.key === "free" ? "/register" : "/settings/billing"}
            >
              {plan.cta}
            </Link>
            <div className="mt-6 grid gap-5">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-500">Limits</p>
                <ul className="mt-3 grid gap-2">
                  {plan.limits.map((item) => (
                    <li className="flex gap-2 text-sm font-bold text-slate-700" key={item}>
                      <BadgeCheck aria-hidden="true" className="shrink-0 text-emerald-600" size={17} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-slate-500">Included</p>
                <ul className="mt-3 grid gap-2">
                  {plan.features.map((item) => (
                    <li className="flex gap-2 text-sm font-bold text-slate-700" key={item}>
                      <ShieldCheck aria-hidden="true" className="shrink-0 text-teal-700" size={17} />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>

    <section className="px-5 pb-16">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-5 rounded-lg border border-slate-200 bg-slate-950 p-6 text-white md:flex-row md:items-center">
        <div>
          <div className="flex items-center gap-2 text-teal-200">
            <CreditCard aria-hidden="true" size={20} />
            <span className="text-sm font-black uppercase tracking-wide">Payments later</span>
          </div>
          <h2 className="mt-3 text-2xl font-black">Prepared for Paystack and Stripe checkout</h2>
          <p className="mt-2 max-w-3xl text-sm font-semibold leading-6 text-slate-300">
            Upgrade buttons are placeholders until checkout sessions, webhooks, subscription status sync, and invoices are connected.
          </p>
        </div>
        <Link className="inline-flex min-h-11 items-center justify-center rounded-lg bg-white px-4 text-sm font-black text-slate-950" to="/register">
          Create account
        </Link>
      </div>
    </section>
  </main>
);
