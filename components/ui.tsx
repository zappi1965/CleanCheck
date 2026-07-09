import Link from "next/link";
import { clsx } from "clsx";

export function Badge({ children, tone = "info" }: { children: React.ReactNode; tone?: "info" | "success" | "warning" | "danger" | "neutral" }) {
  const tones = {
    info: "bg-sky-50 text-sky-700 ring-sky-200/80",
    success: "bg-emerald-50 text-emerald-700 ring-emerald-200/80",
    warning: "bg-amber-50 text-amber-800 ring-amber-200/80",
    danger: "bg-rose-50 text-rose-700 ring-rose-200/80",
    neutral: "bg-slate-50 text-slate-600 ring-slate-200/80"
  };
  return <span className={clsx("inline-flex max-w-full items-center whitespace-normal break-words rounded-full px-3 py-1 text-left text-xs font-semibold leading-snug tracking-wide ring-1", tones[tone])}>{children}</span>;
}

export function ButtonLink({ href, children, variant = "primary", className = "" }: { href: string; children: React.ReactNode; variant?: "primary" | "secondary" | "ghost"; className?: string }) {
  const variants = {
    primary: "bg-gradient-to-r from-sky-500 to-cyan-500 text-white shadow-lg shadow-sky-500/20 hover:translate-y-[-1px] hover:shadow-xl hover:shadow-sky-500/25",
    secondary: "bg-white text-slate-900 ring-1 ring-slate-200 hover:bg-slate-50 hover:ring-slate-300",
    ghost: "text-slate-700 hover:bg-slate-100"
  };
  return <Link className={clsx("inline-flex touch-target max-w-full items-center justify-center whitespace-normal break-words rounded-2xl px-5 py-3 text-center text-sm font-semibold leading-tight transition duration-200", variants[variant], className)} href={href}>{children}</Link>;
}

export function Section({ id, eyebrow, title, subtitle, children }: { id?: string; eyebrow?: string; title: string; subtitle?: string; children: React.ReactNode }) {
  return (
    <section id={id} className="mx-auto w-full max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
      <div className="mb-9 max-w-3xl">
        {eyebrow && <p className="mb-3 text-sm font-bold uppercase tracking-[0.2em] text-sky-600">{eyebrow}</p>}
        <h2 className="text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">{title}</h2>
        {subtitle && <p className="mt-4 text-lg leading-8 text-slate-600">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={clsx("card min-w-0 overflow-hidden p-5 transition duration-200 sm:p-6", className)}>{children}</div>;
}

export function KpiCard({ label, value, detail, tone = "info" }: { label: string; value: string; detail?: string; tone?: "info" | "success" | "warning" | "danger" | "neutral" }) {
  const dot = { info: "bg-sky-500", success: "bg-emerald-500", warning: "bg-amber-500", danger: "bg-rose-500", neutral: "bg-slate-400" }[tone];
  return (
    <Card className="p-5 hover:-translate-y-0.5 hover:shadow-lg">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="min-w-0 text-sm font-medium text-slate-500">{label}</p>
        <span className={clsx("h-2.5 w-2.5 rounded-full", dot)} />
      </div>
      <p className="mt-3 min-w-0 text-3xl font-black leading-tight text-slate-950">{value}</p>
      {detail && <p className="mt-2 text-sm text-slate-500">{detail}</p>}
    </Card>
  );
}

export function ProgressBar({ value }: { value: number }) {
  return <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100"><div className="h-3 rounded-full bg-gradient-to-r from-sky-500 via-cyan-500 to-teal-500 transition-all duration-300" style={{ width: `${Math.min(100, Math.max(0, value))}%` }} /></div>;
}

export function EmptyState({ title, text, action }: { title: string; text: string; action?: React.ReactNode }) {
  return (
    <Card className="text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 text-2xl">✓</div>
      <h3 className="text-lg font-black text-slate-950">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">{text}</p>
      {action && <div className="mt-5">{action}</div>}
    </Card>
  );
}

export function PageHeader({ eyebrow, title, subtitle, action }: { eyebrow?: string; title: string; subtitle?: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex min-w-0 flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
      <div className="min-w-0">
        {eyebrow && <p className="mb-2 text-sm font-bold uppercase tracking-[0.2em] text-sky-600">{eyebrow}</p>}
        <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-3 max-w-3xl text-slate-600">{subtitle}</p>}
      </div>
      {action && <div className="shrink-0 max-w-full">{action}</div>}
    </div>
  );
}
