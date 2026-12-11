import Link from "next/link";
import { notFound } from "next/navigation";
import { getPorts, getVessel, getVoyage, getVoyageContainers } from "@/lib/queries";
import { KV, LinkButton, Meter, PageHead, Panel, StatusPill, Tape } from "@/components/ui";
import { ContainerRow } from "@/components/ContainerRow";
import { dateTime, relative } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function VoyagePage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const voyage = await getVoyage(decodeURIComponent(code));
  if (!voyage) notFound();

  const [ports, vessel, boxes] = await Promise.all([
    getPorts(),
    getVessel(voyage.vesselImo),
    getVoyageContainers(voyage.code),
  ]);
  const port = (c: string) => ports.find((p) => p.code === c);

  return (
    <>
      <Link href="/voyages" className="num mb-4 inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.14em] text-muted hover:text-ink">
        ← Voyage board
      </Link>

      <PageHead
        eyebrow={`${voyage.service} · ${voyage.status.replace("_", " ")}`}
        title={voyage.code}
        lede={`${port(voyage.origin)?.name} to ${port(voyage.destination)?.name} on ${vessel?.name ?? "vessel"}, ${vessel?.teu.toLocaleString("en-GB")} TEU.`}
        right={
          <div className="flex items-center gap-3">
            <StatusPill status={voyage.status} />
            <LinkButton href={`/containers?q=${voyage.code}`} variant="quiet">
              Boxes on board
            </LinkButton>
          </div>
        }
      />

      <Tape
        items={[
          { label: "Sailed", value: `${voyage.progress}`, unit: "%" },
          { label: "TEU booked", value: voyage.teuBooked.toLocaleString("en-GB") },
          { label: "ETD", value: dateTime(voyage.etd).split(",")[0] },
          { label: "ETA", value: dateTime(voyage.eta).split(",")[0] },
          { label: "Boxes on board", value: String(boxes.length) },
          { label: "Calls", value: String(voyage.calls.length) },
        ]}
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Panel title="Itinerary" meta={`${voyage.calls.length} port calls`}>
            <ol className="relative ml-1 border-l border-line pl-5">
              {voyage.calls.map((call) => (
                <li key={call.port} className="relative pb-5 last:pb-0">
                  <span
                    className={`absolute -left-[26px] top-1 h-2.5 w-2.5 rounded-full border-2 ${
                      call.state === "current"
                        ? "border-accent bg-accent"
                        : call.state === "done"
                          ? "border-ok bg-ok"
                          : "border-line-strong bg-surface"
                    }`}
                  />
                  <div className="flex flex-wrap items-baseline gap-x-2">
                    <span className="num text-[12.5px] font-semibold">{call.port}</span>
                    <span className="text-[13px]">{port(call.port)?.name}</span>
                    <span className="text-[11.5px] text-muted">{port(call.port)?.country}</span>
                    {call.state === "current" && <StatusPill status="berthed" label="Current call" />}
                  </div>
                  <p className="num mt-0.5 text-[11.5px] text-muted">
                    ATA {dateTime(call.arrive)} · ATD {dateTime(call.depart)} · {relative(call.arrive)}
                  </p>
                </li>
              ))}
            </ol>
          </Panel>
        </div>

        <div className="lg:col-span-5">
          <Panel title="Vessel" meta={vessel?.imo}>
            <dl>
              <KV label="Name">{vessel?.name}</KV>
              <KV label="Flag">{vessel?.flag}</KV>
              <KV label="Capacity">{vessel?.teu.toLocaleString("en-GB")} TEU</KV>
              <KV label="Length overall">{vessel?.loa} m</KV>
              <KV label="Built">{vessel?.built}</KV>
            </dl>
            <div className="mt-4">
              <div className="mb-1 flex justify-between text-[11px] text-muted">
                <span>Slot utilisation</span>
                <span className="num">{Math.round((voyage.teuBooked / voyage.teuCapacity) * 100)}%</span>
              </div>
              <Meter value={Math.round((voyage.teuBooked / voyage.teuCapacity) * 100)} />
            </div>
          </Panel>
        </div>

        <div className="lg:col-span-12">
          <Panel title="Manifest on board" meta={`${boxes.length} boxes`} flush>
            <div className="divide-y divide-rule">
              {boxes.map((b) => (
                <ContainerRow key={b.number} box={b} showPort={false} />
              ))}
              {boxes.length === 0 && (
                <p className="px-4 py-8 text-center text-[13px] text-muted">No boxes assigned to this voyage yet.</p>
              )}
            </div>
          </Panel>
        </div>
      </div>
    </>
  );
}
