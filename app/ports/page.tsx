import { getPorts, getVessels } from "@/lib/queries";
import { Meter, PageHead, Panel, Tape } from "@/components/ui";

export const dynamic = "force-dynamic";

export default async function PortsPage() {
  const [ports, vessels] = await Promise.all([getPorts(), getVessels()]);
  const slots = ports.reduce((s, p) => s + p.yardSlots, 0);
  const used = ports.reduce((s, p) => s + p.yardUsed, 0);

  return (
    <>
      <PageHead
        eyebrow="Network"
        title="Eight ports, one yard number each."
        lede="The terminals Manifest sails into, with the yard occupancy the planner watches and the berths available at each call."
      />

      <Tape
        items={[
          { label: "Ports", value: String(ports.length) },
          { label: "Terminals", value: String(ports.reduce((s, p) => s + p.terminals, 0)) },
          { label: "Berths", value: String(ports.reduce((s, p) => s + p.berths, 0)) },
          { label: "Yard slots", value: slots.toLocaleString("en-GB") },
          { label: "Occupied", value: `${Math.round((used / slots) * 100)}`, unit: "%" },
          { label: "Vessels", value: String(vessels.length) },
        ]}
      />

      <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {ports.map((p) => {
          const pct = Math.round((p.yardUsed / p.yardSlots) * 100);
          return (
            <Panel key={p.code} title={p.code} meta={p.country}>
              <p className="text-[15px] font-semibold">{p.name}</p>
              <p className="num mt-0.5 text-[11.5px] text-muted">
                {p.terminals} terminals · {p.berths} berths · {p.timezone}
              </p>
              <div className="mt-3">
                <div className="mb-1 flex items-baseline justify-between">
                  <span className="num text-[11px] text-muted">Yard</span>
                  <span className="num text-[11.5px] font-semibold">
                    {p.yardUsed.toLocaleString("en-GB")} / {p.yardSlots.toLocaleString("en-GB")} · {pct}%
                  </span>
                </div>
                <Meter value={pct} tone={pct > 85 ? "bad" : pct > 70 ? "warn" : "accent"} />
              </div>
            </Panel>
          );
        })}
      </div>

      <Panel className="mt-4" title="Fleet" meta={`${vessels.length} vessels`} flush>
        <div className="hidden grid-cols-[1.4fr_1fr_1fr_1fr_1fr] gap-3 border-b border-line px-4 py-2 sm:grid">
          {["Vessel", "IMO", "Flag", "TEU", "LOA"].map((h) => (
            <span key={h} className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">
              {h}
            </span>
          ))}
        </div>
        <ul className="divide-y divide-rule">
          {vessels.map((v) => (
            <li key={v.imo} className="grid grid-cols-2 gap-x-3 gap-y-1 px-4 py-2.5 text-[12.5px] sm:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]">
              <span className="font-semibold">{v.name}</span>
              <span className="num text-muted">{v.imo}</span>
              <span className="text-muted">{v.flag}</span>
              <span className="num">{v.teu.toLocaleString("en-GB")}</span>
              <span className="num text-muted">{v.loa} m</span>
            </li>
          ))}
        </ul>
      </Panel>
    </>
  );
}
