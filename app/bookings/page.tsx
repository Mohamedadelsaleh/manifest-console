import Link from "next/link";
import { getBookings, getPorts } from "@/lib/queries";
import { PageHead, Panel, StatusPill, Tape } from "@/components/ui";
import { BookingForm } from "@/components/BookingForm";
import { dateTime, relative } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function BookingsPage() {
  const [bookings, ports] = await Promise.all([getBookings(), getPorts()]);
  const open = bookings.filter((b) => ["draft", "confirmed"].includes(b.status));
  const boxes = bookings.reduce((s, b) => s + b.boxes, 0);

  return (
    <>
      <PageHead
        eyebrow="Bookings"
        title="Book it, and it is on the manifest."
        lede="A booking writes the booking, one container record per box and a first handling event, in one server action. The box then appears in the manifest with its own free time."
      />

      <Tape
        items={[
          { label: "Bookings", value: String(bookings.length) },
          { label: "Open", value: String(open.length), tone: "accent" },
          { label: "Boxes booked", value: String(boxes) },
          { label: "In transit", value: String(bookings.filter((b) => b.status === "in_transit").length) },
          { label: "Delivered", value: String(bookings.filter((b) => b.status === "delivered").length) },
          { label: "Next cutoff", value: open.length ? relative(open[open.length - 1].cutoff) : "—" },
        ]}
      />

      <div className="mt-5 grid gap-4 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <Panel title="New booking" meta="writes 3 records">
            <BookingForm ports={ports.map((p) => ({ code: p.code, name: p.name }))} />
          </Panel>
        </div>

        <div className="lg:col-span-7">
          <Panel title="Bookings" meta={`${bookings.length} refs`} flush>
            <ul className="divide-y divide-rule">
              {bookings.map((b) => (
                <li key={b.ref} className="flex flex-wrap items-baseline gap-x-3 gap-y-1 px-4 py-3">
                  <span className="num text-[12.5px] font-semibold">{b.ref}</span>
                  <StatusPill status={b.status} />
                  <span className="truncate text-[12.5px]">{b.shipper}</span>
                  <span className="num ml-auto text-[11px] text-muted">
                    {b.boxes} × {b.containerType}
                  </span>
                  <span className="num w-full text-[11px] text-muted sm:w-auto">
                    {b.origin} → {b.destination} · cutoff {dateTime(b.cutoff)} ({relative(b.cutoff)})
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <Panel className="mt-4" title="Where they are" meta="lane split">
            <ul className="flex flex-col gap-2">
              {Array.from(
                bookings.reduce((m, b) => {
                  const key = `${b.origin}→${b.destination}`;
                  m.set(key, (m.get(key) ?? 0) + b.boxes);
                  return m;
                }, new Map<string, number>()),
              )
                .sort((a, b) => b[1] - a[1])
                .slice(0, 6)
                .map(([lane, n]) => (
                  <li key={lane} className="flex items-center justify-between gap-3">
                    <span className="num text-[12px]">{lane}</span>
                    <span className="num text-[11.5px] text-muted">{n} boxes</span>
                  </li>
                ))}
            </ul>
            <p className="mt-3 text-[11.5px] text-muted">
              Bookings that reach <Link href="/containers?status=booked" className="text-accent-deep hover:underline">booked</Link> state land in the manifest immediately.
            </p>
          </Panel>
        </div>
      </div>
    </>
  );
}
