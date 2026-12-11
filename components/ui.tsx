import Link from "next/link";
import type { ReactNode } from "react";
import { statusLabel } from "@/lib/format";

export function PageHead({
  eyebrow,
  title,
  lede,
  right,
}: {
  eyebrow: string;
  title: string;
  lede?: string;
  right?: ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="num text-[11px] font-medium uppercase tracking-[0.18em] text-accent-deep">{eyebrow}</p>
        <h1 className="mt-1.5 text-[clamp(26px,5.2vw,42px)] font-extrabold leading-[1.03] tracking-[-0.035em]">
          {title}
        </h1>
        {lede && <p className="mt-2.5 max-w-[62ch] text-[14.5px] leading-relaxed text-muted">{lede}</p>}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  );
}

export function Tape({
  items,
}: {
  items: { label: string; value: string; unit?: string; tone?: "accent" | "plain" | "bad" }[];
}) {
  return (
    <section
      aria-label="Key figures"
      className="grid grid-cols-2 gap-x-4 gap-y-5 border-y border-line py-4 sm:grid-cols-3 lg:grid-cols-6 lg:gap-x-0 lg:divide-x lg:divide-line"
    >
      {items.map((item, i) => (
        <div key={item.label} className={`lg:px-4 ${i === 0 ? "lg:pl-0" : ""}`}>
          <p className="num text-[10px] font-medium uppercase tracking-[0.15em] text-muted">{item.label}</p>
          <p
            className={`num mt-1.5 text-[clamp(24px,6.4vw,34px)] font-semibold leading-none tracking-[-0.03em] ${
              item.tone === "accent" ? "text-accent-deep" : item.tone === "bad" ? "text-bad" : "text-ink"
            }`}
          >
            {item.value}
            {item.unit && <span className="ml-1 text-[12px] font-medium tracking-normal text-muted">{item.unit}</span>}
          </p>
        </div>
      ))}
    </section>
  );
}

export function Panel({
  title,
  meta,
  action,
  children,
  className = "",
  flush = false,
}: {
  title: string;
  meta?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  flush?: boolean;
}) {
  return (
    <section className={`overflow-hidden rounded-xl border border-line bg-surface ${className}`}>
      <header className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <h2 className="text-[12px] font-bold uppercase tracking-[0.12em]">{title}</h2>
        {meta && <span className="num text-[11px] text-muted">{meta}</span>}
        <div className="ml-auto flex items-center gap-2">{action}</div>
      </header>
      <div className={flush ? "" : "p-4"}>{children}</div>
    </section>
  );
}

const toneClass: Record<string, string> = {
  ok: "text-ok",
  warn: "text-warn",
  bad: "text-bad",
  hold: "text-hold",
  info: "text-info",
  muted: "text-muted",
  accent: "text-accent-deep",
};

const statusTone: Record<string, string> = {
  at_sea: "info",
  loaded: "info",
  customs: "warn",
  discharged: "warn",
  on_hold: "hold",
  delayed: "bad",
  booked: "muted",
  gate_in: "muted",
  released: "ok",
  gate_out: "ok",
  completed: "ok",
  berthed: "accent",
  loading: "accent",
  planned: "muted",
  draft: "muted",
  confirmed: "info",
  in_transit: "info",
  delivered: "ok",
};

export function StatusPill({ status, label }: { status: string; label?: string }) {
  const tone = statusTone[status] ?? "muted";
  return (
    <span className={`inline-flex items-center gap-1.5 whitespace-nowrap text-[11.5px] font-semibold ${toneClass[tone]}`}>
      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-current" />
      {label ?? statusLabel[status] ?? status}
    </span>
  );
}

export function Meter({ value, tone = "accent" }: { value: number; tone?: "accent" | "ok" | "bad" | "warn" }) {
  const pct = Math.max(0, Math.min(100, value));
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--rule)]" aria-hidden>
      <div
        className={`h-full rounded-full ${
          tone === "ok" ? "bg-ok" : tone === "bad" ? "bg-bad" : tone === "warn" ? "bg-warn" : "bg-accent"
        }`}
        style={{ width: `${pct}%` }}
      />
    </div>
  );
}

export function LinkButton({
  href,
  children,
  variant = "primary",
}: {
  href: string;
  children: ReactNode;
  variant?: "primary" | "quiet";
}) {
  const base =
    "focus-ring inline-flex items-center justify-center gap-1.5 rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors";
  return (
    <Link
      href={href}
      className={
        variant === "primary"
          ? `${base} bg-accent text-accent-ink hover:brightness-105`
          : `${base} border border-line text-ink hover:border-line-strong`
      }
    >
      {children}
    </Link>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="px-4 py-10 text-center text-[13px] text-muted">{children}</p>;
}

export function KV({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5 border-b border-rule py-2 last:border-0">
      <dt className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">{label}</dt>
      <dd className="text-[13.5px] font-medium">{children}</dd>
    </div>
  );
}
