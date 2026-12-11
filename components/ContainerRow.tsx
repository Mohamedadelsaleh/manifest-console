import Link from "next/link";
import { Meter, StatusPill } from "./ui";
import type { Container } from "@/lib/types";
import { money } from "@/lib/format";

export function ContainerRow({ box, showPort = true }: { box: Container; showPort?: boolean }) {
  const late = box.freeDaysLeft < 0;
  const tight = box.freeDaysLeft >= 0 && box.freeDaysLeft <= 2;
  return (
    <Link
      href={`/containers/${encodeURIComponent(box.number)}`}
      className="focus-ring group grid grid-cols-[1fr_auto] items-center gap-x-3 gap-y-1 px-4 py-3 transition-colors hover:bg-[var(--rule)]/70 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1.6fr)_auto_auto]"
    >
      <div className="min-w-0">
        <p className="num text-[13px] font-semibold tracking-tight">{box.number}</p>
        <p className="truncate text-[12px] text-muted">{box.cargo}</p>
      </div>

      <div className="hidden min-w-0 sm:block">
        <p className="truncate text-[12.5px]">{box.shipper}</p>
        <p className="truncate text-[11.5px] text-muted">
          {box.type}
          {showPort && box.port ? ` · ${box.port}` : ""}
          {box.voyageCode ? ` · ${box.voyageCode}` : ""}
        </p>
      </div>

      <div className="hidden w-[92px] sm:block">
        <StatusPill status={box.status} />
      </div>

      <div className="w-[104px] text-right">
        <p className={`num text-[12.5px] font-semibold ${late ? "text-bad" : tight ? "text-warn" : "text-ink"}`}>
          {box.freeDaysLeft < 0
            ? `${Math.abs(box.freeDaysLeft)}d over`
            : `${box.freeDaysLeft}d free`}
        </p>
        <p className="num text-[10.5px] text-muted">{late ? money(box.demurragePerDay) + "/day" : box.type}</p>
      </div>
    </Link>
  );
}
