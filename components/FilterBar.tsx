"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";

const statuses = [
  { value: "all", label: "All" },
  { value: "at_sea", label: "At sea" },
  { value: "loaded", label: "Loaded" },
  { value: "discharged", label: "Discharged" },
  { value: "customs", label: "Customs" },
  { value: "on_hold", label: "On hold" },
  { value: "released", label: "Released" },
  { value: "gate_out", label: "Gated out" },
  { value: "booked", label: "Booked" },
];

export function FilterBar({
  ports,
  initial,
}: {
  ports: { code: string; name: string }[];
  initial: { q: string; status: string; port: string; sort: string };
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [q, setQ] = useState(initial.q);
  const [pending, startTransition] = useTransition();
  const first = useRef(true);

  function push(next: Record<string, string>) {
    const sp = new URLSearchParams(params.toString());
    Object.entries(next).forEach(([k, v]) => {
      if (!v || v === "all") sp.delete(k);
      else sp.set(k, v);
    });
    startTransition(() => router.replace(`/containers?${sp.toString()}`, { scroll: false }));
  }

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    const t = setTimeout(() => push({ q }), 280);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  return (
    <div className="mb-4 flex flex-col gap-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Search containers</span>
          <svg
            aria-hidden
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted"
          >
            <circle cx="11" cy="11" r="6.4" stroke="currentColor" strokeWidth="1.9" />
            <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" />
          </svg>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Box number, cargo, shipper, seal…"
            className="focus-ring w-full rounded-lg border border-line bg-surface py-2 pl-9 pr-3 text-[13.5px] outline-none placeholder:text-faint"
          />
        </label>

        <select
          aria-label="Port"
          value={initial.port}
          onChange={(e) => push({ port: e.target.value })}
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13px] font-medium outline-none"
        >
          <option value="all">All ports</option>
          {ports.map((p) => (
            <option key={p.code} value={p.code}>
              {p.code} · {p.name}
            </option>
          ))}
        </select>

        <select
          aria-label="Sort"
          value={initial.sort}
          onChange={(e) => push({ sort: e.target.value })}
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13px] font-medium outline-none"
        >
          <option value="number">Sort: box number</option>
          <option value="free">Sort: free time left</option>
          <option value="weight">Sort: heaviest first</option>
        </select>
      </div>

      <div className="scroll-thin -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
        {statuses.map((s) => {
          const active = initial.status === s.value || (s.value === "all" && !initial.status);
          return (
            <button
              key={s.value}
              type="button"
              onClick={() => push({ status: s.value })}
              aria-pressed={active}
              className={`focus-ring shrink-0 rounded-full border px-3 py-1.5 text-[12.5px] font-semibold transition-colors ${
                active
                  ? "border-accent bg-accent text-accent-ink"
                  : "border-line text-muted hover:border-line-strong hover:text-ink"
              }`}
            >
              {s.label}
            </button>
          );
        })}
        {pending && <span className="num self-center pl-2 text-[11px] text-muted">updating…</span>}
      </div>
    </div>
  );
}
