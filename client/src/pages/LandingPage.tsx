import {
  ArrowRight,
  BadgeCheck,
  BriefcaseBusiness,
  CheckCircle2,
  ChevronDown,
  Clock3,
  FileText,
  FolderKanban,
  LayoutDashboard,
  LockKeyhole,
  MessageSquareText,
  MousePointerClick,
  Send,
  ShieldCheck,
  Sparkles,
  UsersRound
} from "lucide-react";
import { Link } from "react-router-dom";

import { Logo } from "../components/brand/Logo";

const navItems = [
  { label: "Preview", href: "#demo" },
  { label: "Features", href: "#features" },
  { label: "Pricing", href: "#pricing" },
  { label: "FAQ", href: "#faq" }
];

const painPoints = [
  {
    title: "Client feedback gets scattered",
    copy: "Approval notes, change requests, and quick voice-note decisions no longer have to live across inboxes and chat threads."
  },
  {
    title: "Project status takes too much explaining",
    copy: "Give every client a polished view of progress, blockers, review items, and completed work before they ask for an update."
  },
  {
    title: "Freelance delivery starts feeling improvised",
    copy: "Replace patched-together spreadsheets with a professional workspace built around client projects and handoffs."
  }
];

const features = [
  {
    icon: FolderKanban,
    title: "Client project boards",
    copy: "Track each client build from backlog to review with project-specific tasks, priorities, due dates, and progress."
  },
  {
    icon: MessageSquareText,
    title: "Feedback tied to tasks",
    copy: "Turn client comments into organized, resolvable feedback so scope conversations stay attached to the actual work."
  },
  {
    icon: FileText,
    title: "Files beside decisions",
    copy: "Keep briefs, screenshots, assets, and handoff documents close to the tasks and milestones they support."
  },
  {
    icon: LayoutDashboard,
    title: "Progress reports",
    copy: "Send clean updates with completed tasks, urgent blockers, client feedback, and completion percentage in one view."
  },
  {
    icon: UsersRound,
    title: "Workspace control",
    copy: "Separate personal freelance work, agency delivery, and client-facing access without mixing teams or accounts."
  },
  {
    icon: ShieldCheck,
    title: "Professional client access",
    copy: "Invite clients into the right project surface while keeping internal tasks, files, and notes protected."
  }
];

const steps = [
  {
    title: "Create a workspace",
    copy: "Set up a workspace for your freelance business, agency team, or dedicated client account."
  },
  {
    title: "Add clients and projects",
    copy: "Create each engagement with the client, timeline, files, tasks, and delivery status in one place."
  },
  {
    title: "Share progress professionally",
    copy: "Use reports and the client portal to turn daily project work into confident client communication."
  }
];

const pricing = [
  {
    name: "Free",
    price: "$0",
    description: "For solo developers organizing the first few client projects.",
    features: ["1 workspace", "Client and project dashboard", "Task board", "Basic client updates"]
  },
  {
    name: "Pro",
    price: "$9",
    description: "For freelancers who want a polished operating system for client delivery.",
    features: ["Unlimited projects", "Client feedback tracking", "File organization", "Progress reports"],
    highlighted: true
  },
  {
    name: "Agency",
    price: "$29",
    description: "For small teams managing multiple client builds at once.",
    features: ["Team workspaces", "Client portal access", "Role permissions", "Agency project views"]
  },
  {
    name: "White Label",
    price: "$99",
    description: "For agencies that want client-facing delivery to feel fully branded.",
    features: ["Custom branding", "White-label portal", "Priority support", "Advanced client reporting"]
  }
];

const testimonials = [
  {
    quote: "TaskPilot gives freelance delivery the structure clients expect from a larger studio.",
    author: "Placeholder testimonial",
    role: "Freelance full-stack developer"
  },
  {
    quote: "The client portal makes progress feel visible without adding another meeting to the calendar.",
    author: "Placeholder testimonial",
    role: "Small agency founder"
  },
  {
    quote: "Finally, feedback lives beside the task it belongs to instead of disappearing into chat history.",
    author: "Placeholder testimonial",
    role: "Productized service owner"
  }
];

const faqs = [
  {
    question: "Is TaskPilot only for software projects?",
    answer:
      "TaskPilot is designed around freelance developers and agencies, so the language, workflow, and reporting fit client builds, retainers, fixes, launches, and handoffs."
  },
  {
    question: "Can clients see internal notes?",
    answer:
      "No. The client portal is designed to expose only the project updates, feedback, and progress details you choose to share."
  },
  {
    question: "Can I manage more than one business or team?",
    answer:
      "Yes. Workspaces let you separate solo freelance projects, agency delivery, and dedicated client teams."
  },
  {
    question: "Does TaskPilot replace my existing chat tools?",
    answer:
      "Not completely. It gives important client feedback and project decisions a permanent home so chat stays useful without becoming the source of truth."
  }
];

const DashboardPreview = () => (
  <div className="mx-auto w-full max-w-5xl rounded-lg border border-purple-200 bg-white p-3 shadow-2xl shadow-purple-200/60">
    <div className="grid min-h-[460px] overflow-hidden rounded-lg border border-slate-200 bg-slate-50 lg:grid-cols-[220px_1fr]">
      <aside className="hidden border-r border-slate-200 bg-white p-4 lg:block">
        <div className="flex items-center gap-2">
          <img alt="" className="h-9 w-9" src="/favicon.svg" />
          <div>
            <strong className="block text-sm text-slate-950">Studio Workspace</strong>
            <span className="text-xs font-bold text-slate-500">Client delivery</span>
          </div>
        </div>
        <div className="mt-8 grid gap-2">
          {["Dashboard", "Projects", "Feedback", "Files", "Reports"].map((item, index) => (
            <div
              className={[
                "rounded-lg px-3 py-2 text-sm font-bold",
                index === 1 ? "bg-purple-700 text-white" : "text-slate-500"
              ].join(" ")}
              key={item}
            >
              {item}
            </div>
          ))}
        </div>
      </aside>
      <div className="p-4 sm:p-6">
        <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-purple-700">Client portal rebuild</p>
            <h3 className="mt-1 text-2xl font-black text-slate-950">Aster Labs delivery dashboard</h3>
          </div>
          <div className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-700">72% complete</div>
        </div>
        <div className="mt-5 grid gap-3 sm:grid-cols-3">
          {[
            ["Active tasks", "18"],
            ["Client feedback", "7"],
            ["Files shared", "24"]
          ].map(([label, value]) => (
            <div className="rounded-lg border border-slate-200 bg-white p-4" key={label}>
              <span className="text-xs font-black uppercase tracking-wide text-slate-500">{label}</span>
              <strong className="mt-2 block text-3xl font-black text-slate-950">{value}</strong>
            </div>
          ))}
        </div>
        <div className="mt-5 grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-lg border border-slate-200 bg-white p-4">
            <div className="flex items-center justify-between gap-3">
              <h4 className="font-black text-slate-950">Current sprint</h4>
              <span className="text-xs font-black text-purple-700">Review week</span>
            </div>
            <div className="mt-4 grid gap-3">
              {[
                ["Map client approval flows", "Review", "High"],
                ["Upload launch checklist", "In progress", "Medium"],
                ["Resolve homepage feedback", "Completed", "Urgent"]
              ].map(([task, status, priority]) => (
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3" key={task}>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <strong className="text-sm text-slate-950">{task}</strong>
                    <span className="rounded-full bg-white px-2 py-1 text-xs font-black text-slate-600 ring-1 ring-slate-200">
                      {priority}
                    </span>
                  </div>
                  <p className="mt-2 text-xs font-bold text-purple-700">{status}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-lg border border-purple-200 bg-purple-50 p-4">
            <h4 className="font-black text-purple-950">Client update</h4>
            <p className="mt-3 text-sm leading-6 text-purple-950">
              Homepage revisions are complete. Two portal tasks are in review, and the remaining blocker is final copy approval.
            </p>
            <div className="mt-5 rounded-lg bg-white p-3 text-sm font-black text-purple-800 ring-1 ring-purple-100">
              Ready to copy into a progress report
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
);

export const LandingPage = () => (
  <main className="min-h-screen bg-white text-slate-950">
    <nav className="sticky top-0 z-40 border-b border-purple-100 bg-white/90 backdrop-blur">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-5">
        <Link className="flex items-center gap-2" to="/">
          <Logo compact />
        </Link>
        <div className="hidden items-center gap-6 lg:flex">
          {navItems.map((item) => (
            <a className="text-sm font-bold text-slate-600 transition hover:text-purple-700" href={item.href} key={item.href}>
              {item.label}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Link className="hidden min-h-10 items-center rounded-lg px-3 text-sm font-black text-slate-600 hover:bg-purple-50 sm:inline-flex" to="/login">
            Sign in
          </Link>
          <Link className="inline-flex min-h-10 items-center rounded-lg bg-purple-700 px-4 text-sm font-black text-white transition hover:bg-purple-800" to="/register">
            Start Free
          </Link>
        </div>
      </div>
    </nav>

    <section className="relative isolate overflow-hidden bg-white">
      <div className="absolute inset-x-0 top-0 -z-10 h-full bg-[linear-gradient(180deg,#f5f3ff_0%,#ffffff_52%,#ffffff_100%)]" />
      <div className="mx-auto max-w-7xl px-5 pb-16 pt-16 sm:pt-20 lg:pb-24">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-purple-200 bg-white px-3 py-2 text-sm font-black text-purple-800 shadow-sm">
            <Sparkles aria-hidden="true" size={16} />
            Built for freelancers, studios, and client delivery teams
          </div>
          <h1 className="mt-8 text-5xl font-black leading-tight text-slate-950 md:text-7xl">
            Manage Client Projects Like a Professional Developer
          </h1>
          <p className="mx-auto mt-6 max-w-3xl text-lg font-semibold leading-8 text-slate-600">
            TaskPilot helps freelancers and small agencies organize tasks, client feedback, files, and project progress in one simple dashboard.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-purple-700 px-6 text-sm font-black text-white shadow-lg shadow-purple-200 transition hover:bg-purple-800" to="/register">
              Start Free
              <ArrowRight aria-hidden="true" size={18} />
            </Link>
            <a className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-purple-200 bg-white px-6 text-sm font-black text-purple-800 transition hover:bg-purple-50" href="#demo">
              View Demo
              <MousePointerClick aria-hidden="true" size={18} />
            </a>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3 text-sm font-bold text-slate-500">
            {["No credit card required", "Client-ready reports", "Private workspaces"].map((item) => (
              <span className="inline-flex items-center gap-2" key={item}>
                <CheckCircle2 aria-hidden="true" className="text-emerald-600" size={16} />
                {item}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-14" id="demo">
          <DashboardPreview />
        </div>
      </div>
    </section>

    <section className="border-y border-slate-200 bg-slate-50 px-5 py-16">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-black uppercase tracking-wide text-purple-700">Why freelancers switch</p>
          <h2 className="mt-3 text-4xl font-black text-slate-950">Client work breaks down when the source of truth is scattered.</h2>
        </div>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {painPoints.map((item) => (
            <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60" key={item.title}>
              <Clock3 aria-hidden="true" className="text-purple-700" size={24} />
              <h3 className="mt-5 text-xl font-black text-slate-950">{item.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{item.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="px-5 py-20" id="features">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-8 lg:grid-cols-[0.7fr_1fr] lg:items-end">
          <div>
            <p className="text-sm font-black uppercase tracking-wide text-purple-700">Features</p>
            <h2 className="mt-3 text-4xl font-black text-slate-950">Everything around the client project, not around a generic checklist.</h2>
          </div>
          <p className="text-lg font-semibold leading-8 text-slate-600">
            TaskPilot keeps delivery work organized around the way freelancers and agencies actually operate: clients, projects, feedback, files, reports, and handoffs.
          </p>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {features.map((item) => {
            const Icon = item.icon;

            return (
              <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60 transition hover:-translate-y-1 hover:border-purple-200 hover:shadow-purple-100" key={item.title}>
                <div className="grid h-11 w-11 place-items-center rounded-lg bg-purple-50 text-purple-700">
                  <Icon aria-hidden="true" size={22} />
                </div>
                <h3 className="mt-5 text-xl font-black text-slate-950">{item.title}</h3>
                <p className="mt-3 leading-7 text-slate-600">{item.copy}</p>
              </article>
            );
          })}
        </div>
      </div>
    </section>

    <section className="bg-purple-950 px-5 py-20 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.8fr_1fr] lg:items-center">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-purple-200">Client portal highlight</p>
          <h2 className="mt-3 text-4xl font-black">Give clients clarity without giving them your whole workspace.</h2>
          <p className="mt-5 text-lg font-semibold leading-8 text-purple-100">
            Share project progress, completed work, review tasks, and feedback threads through a focused client-facing view. Your internal planning stays private.
          </p>
          <Link className="mt-8 inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-black text-purple-900 transition hover:bg-purple-50" to="/register">
            Start Free
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
        </div>
        <div className="rounded-lg border border-purple-700 bg-purple-900 p-5">
          <div className="rounded-lg bg-white p-5 text-slate-950">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black uppercase tracking-wide text-purple-700">Client view</p>
                <h3 className="mt-1 text-2xl font-black">Launch readiness</h3>
              </div>
              <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-black text-emerald-700">On track</span>
            </div>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {["6 completed", "3 in review", "1 open feedback"].map((item) => (
                <div className="rounded-lg bg-slate-50 p-4 text-sm font-black text-slate-700" key={item}>{item}</div>
              ))}
            </div>
            <div className="mt-6 rounded-lg border border-slate-200 p-4">
              <div className="flex items-start gap-3">
                <Send aria-hidden="true" className="mt-1 text-purple-700" size={18} />
                <p className="text-sm font-semibold leading-6 text-slate-600">
                  “The staging review is ready. Please confirm the final testimonial copy before Friday.”
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section className="px-5 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-black uppercase tracking-wide text-purple-700">How it works</p>
          <h2 className="mt-3 text-4xl font-black text-slate-950">From kickoff to client update in three clean moves.</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {steps.map((step, index) => (
            <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60" key={step.title}>
              <span className="grid h-10 w-10 place-items-center rounded-lg bg-purple-700 text-sm font-black text-white">{index + 1}</span>
              <h3 className="mt-5 text-xl font-black text-slate-950">{step.title}</h3>
              <p className="mt-3 leading-7 text-slate-600">{step.copy}</p>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="border-y border-slate-200 bg-slate-50 px-5 py-20" id="pricing">
      <div className="mx-auto max-w-7xl">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-black uppercase tracking-wide text-purple-700">Pricing</p>
          <h2 className="mt-3 text-4xl font-black text-slate-950">Start lean, upgrade when client delivery gets serious.</h2>
        </div>
        <div className="mt-10 grid gap-4 lg:grid-cols-4">
          {pricing.map((plan) => (
            <article
              className={[
                "rounded-lg border bg-white p-6 shadow-sm",
                plan.highlighted ? "border-purple-300 shadow-purple-100 ring-2 ring-purple-100" : "border-slate-200 shadow-slate-200/60"
              ].join(" ")}
              key={plan.name}
            >
              {plan.highlighted ? (
                <span className="inline-flex rounded-full bg-purple-100 px-3 py-1 text-xs font-black text-purple-800">Best for freelancers</span>
              ) : null}
              <h3 className="mt-5 text-2xl font-black text-slate-950">{plan.name}</h3>
              <div className="mt-4 flex items-end gap-1">
                <strong className="text-4xl font-black text-slate-950">{plan.price}</strong>
                <span className="pb-1 text-sm font-bold text-slate-500">/month</span>
              </div>
              <p className="mt-4 min-h-20 leading-7 text-slate-600">{plan.description}</p>
              <Link className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-purple-700 px-4 text-sm font-black text-white transition hover:bg-purple-800" to="/register">
                Start Free
              </Link>
              <ul className="mt-6 grid gap-3">
                {plan.features.map((feature) => (
                  <li className="flex gap-2 text-sm font-bold text-slate-600" key={feature}>
                    <BadgeCheck aria-hidden="true" className="shrink-0 text-emerald-600" size={18} />
                    {feature}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="px-5 py-20">
      <div className="mx-auto max-w-7xl">
        <div className="max-w-3xl">
          <p className="text-sm font-black uppercase tracking-wide text-purple-700">Testimonials</p>
          <h2 className="mt-3 text-4xl font-black text-slate-950">Built for the kind of client work that needs trust.</h2>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {testimonials.map((item) => (
            <article className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm shadow-slate-200/60" key={item.quote}>
              <p className="text-lg font-bold leading-8 text-slate-800">“{item.quote}”</p>
              <div className="mt-6 border-t border-slate-200 pt-4">
                <strong className="block text-slate-950">{item.author}</strong>
                <span className="text-sm font-bold text-slate-500">{item.role}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="bg-slate-950 px-5 py-20 text-white" id="faq">
      <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[0.7fr_1fr]">
        <div>
          <p className="text-sm font-black uppercase tracking-wide text-purple-300">FAQ</p>
          <h2 className="mt-3 text-4xl font-black">Questions before you bring clients into TaskPilot?</h2>
        </div>
        <div className="grid gap-3">
          {faqs.map((item) => (
            <details className="group rounded-lg border border-slate-800 bg-slate-900 p-5" key={item.question}>
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-black">
                {item.question}
                <ChevronDown className="shrink-0 transition group-open:rotate-180" size={20} />
              </summary>
              <p className="mt-4 leading-7 text-slate-300">{item.answer}</p>
            </details>
          ))}
        </div>
      </div>
    </section>

    <section className="px-5 py-20">
      <div className="mx-auto max-w-5xl rounded-lg bg-purple-700 p-8 text-center text-white shadow-2xl shadow-purple-200 sm:p-12">
        <LockKeyhole aria-hidden="true" className="mx-auto text-purple-100" size={32} />
        <h2 className="mx-auto mt-5 max-w-3xl text-4xl font-black">Run the next client project from a dashboard that makes you look prepared.</h2>
        <p className="mx-auto mt-4 max-w-2xl text-lg font-semibold leading-8 text-purple-100">
          Start with a clean workspace, organize the client work, and send updates that feel professional from day one.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <Link className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-white px-6 text-sm font-black text-purple-900 transition hover:bg-purple-50" to="/register">
            Start Free
            <ArrowRight aria-hidden="true" size={18} />
          </Link>
          <a className="inline-flex min-h-12 items-center justify-center rounded-lg border border-purple-300 px-6 text-sm font-black text-white transition hover:bg-purple-600" href="#demo">
            View Demo
          </a>
        </div>
      </div>
    </section>

    <footer className="border-t border-slate-200 px-5 py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
        <Link className="flex items-center gap-2" to="/">
          <Logo compact />
        </Link>
        <p className="text-sm font-bold text-slate-500">Client project management for freelance developers and small agencies.</p>
        <div className="flex gap-4 text-sm font-black text-slate-600">
          <Link to="/login">Sign in</Link>
          <Link to="/register">Start Free</Link>
        </div>
      </div>
    </footer>
  </main>
);
