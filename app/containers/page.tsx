import { getContainers, getPorts } from "@/lib/queries";
import { PageHead, Panel, Tape } from "@/components/ui";
import { FilterBar } from "@/components/FilterBar";
import { ContainerRow } from "@/components/ContainerRow";

export const dynamic = "force-dynamic";

type SP = Promise<{ q?: string; status?: string; port?: string; sort?: string }>;

export default async function ContainersPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const filter = {
    q: sp.q ?? "",
    status: sp.status ?? "all",
    port: sp.port ?? "all",
    sort: (sp.sort as "number" | "free" | "weight") ?? "number",
  };

  const [boxes, ports] = await Promise.all([getContainers(filter), getPorts()]);
  const over = boxes.filter((b) => b.freeDaysLeft < 0).length;
  const onHold = boxes.filter((b) => b.status === "on_hold").length;

  return (
    <>
      <PageHead
        eyebrow="Box manifest"
        title="The manifest, filtered."
        lede="Every box Manifest is responsible for right now, with its free time, its seal and where it sits. Search is server-side: the URL carries the filter."
      />

      <Tape
        items={[
          { label: "Matching boxes", value: String(boxes.length) },
          { label: "Over free time", value: String(over), tone: over ? "bad" : "plain" },
          { label: "On hold", value: String(onHold), tone: onHold ? "accent" : "plain" },
          { label: "Reefers", value: String(boxes.filter((b) => b.type.includes("RF")).length) },
          { label: "Total weight", value: `${Math.round(boxes.reduce((s, b) => s + b.weightKg, 0) / 1000)}`, unit: "t" },
          { label: "Ports in view", value: String(new Set(boxes.map((b) => b.port).filter(Boolean)).size) },
        ]}
      />

      <div className="mt-5">
        <FilterBar ports={ports.map((p) => ({ code: p.code, name: p.name }))} initial={filter} />

        <Panel title="Boxes" meta={`${boxes.length} rows`} flush>
          <div className="hidden grid-cols-[minmax(0,1.15fr)_minmax(0,1.6fr)_auto_auto] gap-3 border-b border-line px-4 py-2 sm:grid">
            <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Box / cargo</span>
            <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Shipper / routing</span>
            <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">State</span>
            <span className="num text-right text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Free time</span>
          </div>
          <div className="divide-y divide-rule">
            {boxes.map((b) => (
              <ContainerRow key={b.number} box={b} />
            ))}
          </div>
          {boxes.length === 0 && (
            <p className="px-4 py-12 text-center text-[13px] text-muted">
              Nothing matches that filter. Clear the search or pick another state.
            </p>
          )}
        </Panel>
      </div>
    </>
  );
}
