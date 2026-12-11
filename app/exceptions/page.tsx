import Link from "next/link";
import { getContainers, getHolds } from "@/lib/queries";
import { PageHead, Panel, StatusPill, Tape } from "@/components/ui";
import { SubmitButton } from "@/components/SubmitButton";
import { acknowledgeHold, extendFreeTime, releaseHold } from "@/lib/actions";
import { money, relative } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function ExceptionsPage() {
  const [holds, boxes] = await Promise.all([getHolds(), getContainers({ sort: "free" })]);
  const over = boxes.filter((b) => b.freeDaysLeft < 0);
  const exposure = over.reduce((s, b) => s + b.demurragePerDay, 0);
  const unack = holds.filter((h) => !h.acknowledged);

  return (
    <>
      <PageHead
        eyebrow="Exception queue"
        title="What will cost money today."
        lede="Holds, inspections and boxes past their free time, ordered by what they cost per day. Every action here writes to the database and appends to the box's handling trail."
      />

      <Tape
        items={[
          { label: "Open holds", value: String(holds.length) },
          { label: "Unacknowledged", value: String(unack.length), tone: unack.length ? "accent" : "plain" },
          { label: "Boxes over free time", value: String(over.length), tone: over.length ? "bad" : "plain" },
          { label: "Daily exposure", value: money(exposure), tone: exposure ? "bad" : "plain" },
          { label: "High severity", value: String(holds.filter((h) => h.severity === "high").length) },
          { label: "Owners", value: String(new Set(holds.map((h) => h.owner)).size) },
        ]}
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Panel title="Holds" meta={`${holds.length} open`} flush>
            <ul className="divide-y divide-rule">
              {holds.map((h) => {
                const ageH = Math.round((Date.now() - new Date(h.openedAt).getTime()) / 3600_000);
                const breached = ageH > h.slaHours;
                return (
                  <li key={h.id} className="px-4 py-3">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
                      <Link href={`/containers/${encodeURIComponent(h.containerNumber)}`} className="num text-[13px] font-semibold hover:text-accent-deep">
                        {h.containerNumber}
                      </Link>
                      <span className={`num text-[10.5px] font-semibold uppercase tracking-[0.1em] ${h.severity === "high" ? "text-bad" : h.severity === "medium" ? "text-warn" : "text-muted"}`}>
                        {h.severity}
                      </span>
                      <span className="num ml-auto text-[11px] text-muted">
                        {ageH}h old · SLA {h.slaHours}h {breached && <span className="text-bad">· breached</span>}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[12.5px]">{h.reason}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <span className="num text-[11px] text-muted">
                        {h.id} · {h.owner} · {h.acknowledged ? "acknowledged" : "new"}
                      </span>
                      <div className="ml-auto flex items-center gap-2">
                        {!h.acknowledged && (
                          <form action={acknowledgeHold}>
                            <input type="hidden" name="holdId" value={h.id} />
                            <SubmitButton variant="quiet" pendingLabel="Saving…">
                              Acknowledge
                            </SubmitButton>
                          </form>
                        )}
                        <form action={releaseHold}>
                          <input type="hidden" name="number" value={h.containerNumber} />
                          <SubmitButton pendingLabel="Releasing…">Release</SubmitButton>
                        </form>
                      </div>
                    </div>
                  </li>
                );
              })}
              {holds.length === 0 && <li className="px-4 py-10 text-center text-[13px] text-muted">No open holds.</li>}
            </ul>
          </Panel>
        </div>

        <div className="lg:col-span-5">
          <Panel title="Past free time" meta={`${over.length} boxes`} flush>
            <ul className="divide-y divide-rule">
              {over.slice(0, 10).map((b) => (
                <li key={b.number} className="flex items-center gap-3 px-4 py-2.5">
                  <div className="min-w-0 flex-1">
                    <Link href={`/containers/${encodeURIComponent(b.number)}`} className="num text-[12.5px] font-semibold hover:text-accent-deep">
                      {b.number}
                    </Link>
                    <p className="truncate text-[11.5px] text-muted">
                      {b.port} · {b.consignee}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="num text-[12px] font-semibold text-bad">{Math.abs(b.freeDaysLeft)}d over</p>
                    <p className="num text-[10.5px] text-muted">{money(b.demurragePerDay)}/day</p>
                  </div>
                  <form action={extendFreeTime}>
                    <input type="hidden" name="number" value={b.number} />
                    <input type="hidden" name="days" value="3" />
                    <SubmitButton variant="quiet" pendingLabel="…">
                      +3d
                    </SubmitButton>
                  </form>
                </li>
              ))}
              {over.length === 0 && <li className="px-4 py-10 text-center text-[13px] text-muted">Every box is inside free time.</li>}
            </ul>
          </Panel>

          <Panel className="mt-4" title="Recently cleared" meta="last 6">
            <ul className="flex flex-col gap-2">
              {boxes
                .filter((b) => ["released", "gate_out"].includes(b.status))
                .slice(0, 6)
                .map((b) => (
                  <li key={b.number} className="flex items-center justify-between gap-3">
                    <span className="num text-[12px]">{b.number}</span>
                    <span className="num text-[11px] text-muted">{relative(b.lastEventAt)}</span>
                    <StatusPill status={b.status} />
                  </li>
                ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
