import Link from "next/link";
import { getAttention, getHolds, getOverview, getPorts, getVoyages } from "@/lib/queries";
import { LinkButton, Meter, PageHead, Panel, StatusPill, Tape } from "@/components/ui";
import { SeaLanes } from "@/components/SeaLanes";
import { ContainerRow } from "@/components/ContainerRow";
import { money, relative } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function OverviewPage() {
  const [overview, voyages, ports, attention, holds] = await Promise.all([
    getOverview(),
    getVoyages(),
    getPorts(),
    getAttention(),
    getHolds(),
  ]);

  const live = voyages.filter((v) => ["loading", "at_sea", "berthed", "delayed"].includes(v.status));
  const topPorts = [...ports].sort((a, b) => b.yardUsed / b.yardSlots - a.yardUsed / a.yardSlots).slice(0, 4);
  const unack = holds.filter((h) => !h.acknowledged);

  return (
    <>
      <PageHead
        eyebrow="Command deck · live"
        title="Every box, every leg, one screen."
        lede="Manifest tracks the voyage, the box and the clock together. What is on the water, what is sitting in a yard, and what will cost money if nobody moves it today."
        right={<LinkButton href="/bookings">New booking</LinkButton>}
      />

      <Tape
        items={[
          { label: "Boxes moving", value: String(overview.boxesMoving) },
          { label: "On hold", value: String(overview.boxesOnHold), tone: overview.boxesOnHold ? "accent" : "plain" },
          { label: "Voyages live", value: String(overview.activeVoyages) },
          { label: "Demurrage at risk", value: money(overview.demurrageExposure), tone: overview.demurrageExposure ? "bad" : "plain" },
          { label: "Yard occupancy", value: `${overview.yardPct}`, unit: "%" },
          { label: "Free time < 48h", value: String(overview.freeTimeCritical), tone: overview.freeTimeCritical ? "accent" : "plain" },
        ]}
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-8">
          <Panel title="Sea lanes" meta={`${live.length} live`} flush action={<Link className="num text-[11px] uppercase tracking-[0.12em] text-accent-deep hover:underline" href="/voyages">All voyages</Link>}>
            <SeaLanes voyages={live} ports={ports} />
          </Panel>

          <Panel
            title="Needs you now"
            meta={`${attention.length} boxes`}
            flush
            action={<Link className="num text-[11px] uppercase tracking-[0.12em] text-accent-deep hover:underline" href="/exceptions">Queue</Link>}
          >
            <div className="divide-y divide-rule">
              {attention.map((box) => (
                <ContainerRow key={box.number} box={box} />
              ))}
            </div>
          </Panel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-4">
          <Panel title="Demurrage clock" meta={`${overview.demurrageBoxes} over free time`}>
            <ul className="flex flex-col gap-3">
              {attention
                .filter((b) => b.freeDaysLeft <= 1)
                .slice(0, 4)
                .map((b) => (
                  <li key={b.number} className="flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="num text-[12.5px] font-semibold">{b.number}</p>
                      <p className="truncate text-[11.5px] text-muted">{b.consignee}</p>
                    </div>
                    <div className="text-right">
                      <p className={`num text-[12.5px] font-semibold ${b.freeDaysLeft < 0 ? "text-bad" : "text-warn"}`}>
                        {b.freeDaysLeft < 0 ? `${Math.abs(b.freeDaysLeft)}d over` : `${b.freeDaysLeft}d left`}
                      </p>
                      <p className="num text-[10.5px] text-muted">{money(b.demurragePerDay)}/day</p>
                    </div>
                  </li>
                ))}
              {attention.filter((b) => b.freeDaysLeft <= 1).length === 0 && (
                <li className="text-[12.5px] text-muted">No box is inside its last day of free time.</li>
              )}
            </ul>
          </Panel>

          <Panel title="Hold queue" meta={`${unack.length} unacknowledged`} flush>
            <ul className="divide-y divide-rule">
              {holds.slice(0, 4).map((h) => (
                <li key={h.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="num text-[12px] font-semibold">{h.containerNumber}</p>
                    <p className="truncate text-[11.5px] text-muted">{h.reason}</p>
                  </div>
                  <span className="num shrink-0 text-[10.5px] uppercase tracking-[0.1em] text-muted">
                    {relative(h.openedAt)}
                  </span>
                </li>
              ))}
              {holds.length === 0 && <li className="px-4 py-6 text-center text-[12.5px] text-muted">No open holds.</li>}
            </ul>
          </Panel>

          <Panel title="Yard pressure" meta="used / capacity">
            <ul className="flex flex-col gap-3.5">
              {topPorts.map((p) => {
                const pct = Math.round((p.yardUsed / p.yardSlots) * 100);
                return (
                  <li key={p.code}>
                    <div className="mb-1 flex items-baseline justify-between gap-2">
                      <span className="num text-[12px] font-semibold">{p.code}</span>
                      <span className="num text-[11px] text-muted">
                        {p.yardUsed.toLocaleString("en-GB")} / {p.yardSlots.toLocaleString("en-GB")}
                      </span>
                    </div>
                    <Meter value={pct} tone={pct > 85 ? "bad" : pct > 70 ? "warn" : "accent"} />
                  </li>
                );
              })}
            </ul>
          </Panel>

          <Panel title="Today" meta="handling events">
            <div className="flex items-end gap-6">
              <div>
                <p className="num text-[30px] font-semibold leading-none">{overview.eventsToday}</p>
                <p className="mt-1 text-[11.5px] text-muted">movements logged</p>
              </div>
              <div>
                <p className="num text-[30px] font-semibold leading-none">{overview.bookingsOpen}</p>
                <p className="mt-1 text-[11.5px] text-muted">bookings open</p>
              </div>
              <div>
                <p className="num text-[30px] font-semibold leading-none">
                  {Math.round((overview.teuBooked / Math.max(1, overview.teuCapacity)) * 100)}
                  <span className="text-[14px]">%</span>
                </p>
                <p className="mt-1 text-[11.5px] text-muted">slots filled</p>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
