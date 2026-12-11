import Link from "next/link";
import { notFound } from "next/navigation";
import { getContainer, getContainerEvents, getHoldFor, getPorts, getVoyage } from "@/lib/queries";
import { KV, Meter, PageHead, Panel, StatusPill } from "@/components/ui";
import { ContainerViewer } from "@/components/ContainerViewer";
import { SubmitButton } from "@/components/SubmitButton";
import { acknowledgeHold, extendFreeTime, gateOut, placeHold, releaseHold } from "@/lib/actions";
import { dateTime, kg, money, relative } from "@/lib/format";

export const dynamic = "force-dynamic";

const eventLabel: Record<string, string> = {
  gate_in: "Gate in",
  loaded: "Loaded",
  departed: "Vessel departed",
  arrived: "Vessel arrived",
  discharged: "Discharged",
  customs: "Customs",
  hold: "Hold placed",
  released: "Hold released",
  gate_out: "Gate out",
};

export default async function ContainerPage({ params }: { params: Promise<{ number: string }> }) {
  const { number } = await params;
  const decoded = decodeURIComponent(number);
  const box = await getContainer(decoded);
  if (!box) notFound();

  const [events, hold, ports, voyage] = await Promise.all([
    getContainerEvents(box.number),
    getHoldFor(box.number),
    getPorts(),
    box.voyageCode ? getVoyage(box.voyageCode) : Promise.resolve(null),
  ]);

  const portName = ports.find((p) => p.code === box.port)?.name ?? box.port ?? "—";
  const canGateOut = ["discharged", "customs", "released"].includes(box.status);

  return (
    <>
      <Link href="/containers" className="num mb-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink">
        ← Box manifest
      </Link>

      <PageHead eyebrow={`${box.type} · ${portName}`} title={box.number} lede={box.cargo} right={<StatusPill status={box.status} />} />

      <div className="grid gap-4 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <Panel title="The box" meta={box.type}>
            <ContainerViewer number={box.number} type={box.type} />
          </Panel>

          <Panel title="Handling trail" meta={`${events.length} events`} flush>
            <ol className="divide-y divide-rule">
              {events.map((e) => (
                <li key={e.id} className="flex items-start gap-3 px-4 py-2.5">
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-accent" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold">{eventLabel[e.kind] ?? e.kind}</p>
                    <p className="truncate text-[11.5px] text-muted">
                      {e.place}
                      {e.note ? ` · ${e.note}` : ""}
                    </p>
                  </div>
                  <span className="num shrink-0 text-right text-[11px] text-muted">
                    {dateTime(e.at)}
                    <br />
                    {relative(e.at)}
                  </span>
                </li>
              ))}
              {events.length === 0 && <li className="px-4 py-8 text-center text-[13px] text-muted">No movements recorded yet.</li>}
            </ol>
          </Panel>
        </div>

        <div className="flex flex-col gap-4 lg:col-span-5">
          <Panel title="Free time" meta={box.freeDaysLeft < 0 ? "demurrage running" : "inside free time"}>
            <div className="flex items-end justify-between gap-3">
              <p className={`num text-[34px] font-semibold leading-none ${box.freeDaysLeft < 0 ? "text-bad" : box.freeDaysLeft <= 2 ? "text-warn" : "text-ink"}`}>
                {box.freeDaysLeft < 0 ? `${Math.abs(box.freeDaysLeft)}` : box.freeDaysLeft}
                <span className="ml-1 text-[13px] font-medium text-muted">{box.freeDaysLeft < 0 ? "days over" : "days left"}</span>
              </p>
              <p className="num text-[12px] text-muted">{money(box.demurragePerDay)} / day</p>
            </div>
            <div className="mt-3">
              <Meter
                value={box.freeDaysLeft < 0 ? 100 : Math.min(100, (box.freeDaysLeft / 7) * 100)}
                tone={box.freeDaysLeft < 0 ? "bad" : box.freeDaysLeft <= 2 ? "warn" : "ok"}
              />
            </div>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <form action={extendFreeTime}>
                <input type="hidden" name="number" value={box.number} />
                <input type="hidden" name="days" value="3" />
                <SubmitButton variant="quiet" pendingLabel="Extending…">
                  Extend 3 days
                </SubmitButton>
              </form>
              {canGateOut && (
                <form action={gateOut}>
                  <input type="hidden" name="number" value={box.number} />
                  <SubmitButton pendingLabel="Gating…">Gate out</SubmitButton>
                </form>
              )}
              {hold ? (
                <form action={releaseHold}>
                  <input type="hidden" name="number" value={box.number} />
                  <SubmitButton variant="danger" pendingLabel="Releasing…">
                    Release hold
                  </SubmitButton>
                </form>
              ) : (
                <form action={placeHold}>
                  <input type="hidden" name="number" value={box.number} />
                  <input type="hidden" name="reason" value="Manual operations hold" />
                  <input type="hidden" name="severity" value="medium" />
                  <SubmitButton variant="quiet" pendingLabel="Holding…">
                    Place hold
                  </SubmitButton>
                </form>
              )}
            </div>

            {hold && (
              <div className="mt-4 rounded-lg border border-hold/40 bg-[var(--accent-wash)] px-3 py-2.5">
                <p className="text-[12.5px] font-semibold text-hold">{hold.reason}</p>
                <p className="num mt-0.5 text-[11px] text-muted">
                  {hold.id} · {hold.severity} · opened {relative(hold.openedAt)} · SLA {hold.slaHours}h
                </p>
                {!hold.acknowledged && (
                  <form action={acknowledgeHold} className="mt-2">
                    <input type="hidden" name="holdId" value={hold.id} />
                    <SubmitButton variant="quiet" pendingLabel="Saving…">
                      Acknowledge
                    </SubmitButton>
                  </form>
                )}
              </div>
            )}
          </Panel>

          <Panel title="Particulars">
            <dl>
              <KV label="Type">{box.type}</KV>
              <KV label="Gross weight">{kg(box.weightKg)}</KV>
              <KV label="Seal">{box.seal}</KV>
              <KV label="Yard slot">{box.yardSlot ?? "—"}</KV>
              <KV label="Temperature">{box.temperatureC != null ? `${box.temperatureC} °C` : "Ambient"}</KV>
              <KV label="Shipper">{box.shipper}</KV>
              <KV label="Consignee">{box.consignee}</KV>
              <KV label="Booking">{box.bookingRef ?? "—"}</KV>
              <KV label="Voyage">
                {voyage ? (
                  <Link href={`/voyages/${voyage.code}`} className="num text-accent-deep hover:underline">
                    {voyage.code}
                  </Link>
                ) : (
                  "Not on a voyage"
                )}
              </KV>
              <KV label="Last movement">{dateTime(box.lastEventAt)}</KV>
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
