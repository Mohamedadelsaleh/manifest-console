import Link from "next/link";
import { getPorts, getVoyages } from "@/lib/queries";
import { Meter, PageHead, Panel, StatusPill, Tape } from "@/components/ui";
import { dateTime, relative } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function VoyagesPage() {
  const [voyages, ports] = await Promise.all([getVoyages(), getPorts()]);
  const portName = (code: string) => ports.find((p) => p.code === code)?.name ?? code;
  const live = voyages.filter((v) => ["loading", "at_sea", "berthed", "delayed"].includes(v.status));

  return (
    <>
      <PageHead
        eyebrow="Voyage board"
        title="Six sailings, one clock."
        lede="Every voyage on the service, with the leg it is on, the TEU it is carrying and the hour it is due. Port calls run in the terminal's own local time."
      />

      <Tape
        items={[
          { label: "Live voyages", value: String(live.length) },
          { label: "Delayed", value: String(voyages.filter((v) => v.status === "delayed").length), tone: "bad" },
          { label: "TEU booked", value: voyages.reduce((s, v) => s + v.teuBooked, 0).toLocaleString("en-GB") },
          { label: "TEU capacity", value: voyages.reduce((s, v) => s + v.teuCapacity, 0).toLocaleString("en-GB") },
          { label: "Port calls", value: String(voyages.reduce((s, v) => s + v.calls.length, 0)) },
          { label: "Services", value: String(new Set(voyages.map((v) => v.service)).size) },
        ]}
      />

      <Panel className="mt-5" title="Sailings" meta={`${voyages.length} voyages`} flush>
        <ul className="divide-y divide-rule">
          {voyages.map((v) => (
            <li key={v.code}>
              <Link href={`/voyages/${v.code}`} className="focus-ring block px-4 py-4 transition-colors hover:bg-[var(--rule)]/70">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="num text-[14px] font-semibold tracking-tight">{v.code}</span>
                  <StatusPill status={v.status} />
                  <span className="text-[12.5px] text-muted">{v.service}</span>
                  <span className="num ml-auto text-[11.5px] text-muted">
                    {v.progress}% · ETA {dateTime(v.eta)} ({relative(v.eta)})
                  </span>
                </div>

                <div className="mt-2 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
                  <div>
                    <p className="text-[13.5px] font-semibold">
                      {portName(v.origin)} <span className="text-muted">→</span> {portName(v.destination)}
                    </p>
                    <p className="num mt-0.5 text-[11.5px] text-muted">
                      ETD {dateTime(v.etd)} · {v.calls.length} calls
                    </p>
                  </div>
                  <div className="sm:w-[220px]">
                    <div className="mb-1 flex justify-between text-[11px] text-muted">
                      <span className="num">{v.teuBooked.toLocaleString("en-GB")} TEU</span>
                      <span className="num">of {v.teuCapacity.toLocaleString("en-GB")}</span>
                    </div>
                    <Meter value={Math.round((v.teuBooked / v.teuCapacity) * 100)} tone={v.status === "delayed" ? "bad" : "accent"} />
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
