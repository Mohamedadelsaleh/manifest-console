"use client";

import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { StatusPill } from "./ui";
import type { Port, Voyage } from "@/lib/types";
import { dateTime } from "@/lib/format";

export function SeaLanes({ voyages, ports }: { voyages: Voyage[]; ports: Port[] }) {
  const reduce = useReducedMotion();
  const name = (code: string) => ports.find((p) => p.code === code)?.name ?? code;

  return (
    <ol className="divide-y divide-rule">
      {voyages.map((v, i) => (
        <li key={v.code}>
          <Link
            href={`/voyages/${v.code}`}
            className="focus-ring group block px-4 py-3.5 transition-colors hover:bg-[var(--rule)]/70"
          >
            <div className="flex items-center gap-2.5">
              <span className="num text-[12.5px] font-semibold tracking-tight">{v.code}</span>
              <StatusPill status={v.status} />
              <span className="num ml-auto shrink-0 text-[11px] text-muted">
                {v.teuBooked.toLocaleString("en-GB")}
                <span className="hidden sm:inline"> / {v.teuCapacity.toLocaleString("en-GB")}</span> TEU
              </span>
            </div>

            <div className="mt-2.5 flex items-center gap-2">
              <span className="num shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em]">{v.origin}</span>
              <div className="relative h-[3px] min-w-0 flex-1 rounded-full bg-[var(--rule)]">
                <motion.div
                  className="absolute inset-y-0 left-0 rounded-full bg-accent"
                  initial={reduce ? { width: `${v.progress}%` } : { width: 0 }}
                  animate={{ width: `${v.progress}%` }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease: [0.22, 0.61, 0.36, 1] }}
                />
                <motion.span
                  className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-accent ring-2 ring-surface"
                  initial={reduce ? { left: `${v.progress}%` } : { left: "0%" }}
                  animate={{ left: `${v.progress}%` }}
                  transition={{ duration: 0.9, delay: 0.1 + i * 0.06, ease: [0.22, 0.61, 0.36, 1] }}
                />
              </div>
              <span className="num shrink-0 text-[11px] font-semibold uppercase tracking-[0.08em]">{v.destination}</span>
            </div>

            <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0 text-[11.5px] text-muted">
              <span className="truncate">
                {name(v.origin)} → {name(v.destination)}
              </span>
              <span aria-hidden>·</span>
              <span className="num">ETA {dateTime(v.eta)}</span>
              <span aria-hidden>·</span>
              <span className="num">{v.progress}% sailed</span>
            </div>
          </Link>
        </li>
      ))}
    </ol>
  );
}
