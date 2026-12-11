"use client";

import { useActionState } from "react";
import { createBooking, type ActionState } from "@/lib/actions";
import { SubmitButton } from "./SubmitButton";

const initial: ActionState = { ok: false, message: "" };

export function BookingForm({ ports }: { ports: { code: string; name: string }[] }) {
  const [state, action] = useActionState(createBooking, initial);

  return (
    <form action={action} className="grid gap-3 sm:grid-cols-2">
      <label className="flex flex-col gap-1">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Shipper</span>
        <input
          name="shipper"
          required
          defaultValue=""
          placeholder="Delta Cotton Export"
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none placeholder:text-faint"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Consignee</span>
        <input
          name="consignee"
          required
          placeholder="Rotterdam Import BV"
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none placeholder:text-faint"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Origin</span>
        <select
          name="origin"
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none"
        >
          {ports.map((p) => (
            <option key={p.code} value={p.code}>
              {p.code} · {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Destination</span>
        <select
          name="destination"
          defaultValue={ports[1]?.code}
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none"
        >
          {ports.map((p) => (
            <option key={p.code} value={p.code}>
              {p.code} · {p.name}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Boxes</span>
        <input
          name="boxes"
          type="number"
          min={1}
          max={12}
          defaultValue={1}
          className="focus-ring num rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none"
        />
      </label>
      <label className="flex flex-col gap-1">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Type</span>
        <select
          name="containerType"
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none"
        >
          {["40HC", "40GP", "20GP", "40RF", "20RF"].map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>
      </label>
      <label className="flex flex-col gap-1 sm:col-span-2">
        <span className="num text-[10px] font-medium uppercase tracking-[0.14em] text-muted">Cargo</span>
        <input
          name="cargo"
          required
          placeholder="Cotton yarn, 640 bales"
          className="focus-ring rounded-lg border border-line bg-surface px-3 py-2 text-[13.5px] outline-none placeholder:text-faint"
        />
      </label>

      <div className="flex items-center gap-3 sm:col-span-2">
        <SubmitButton pendingLabel="Booking…">Confirm booking</SubmitButton>
        <span className="num text-[11px] text-muted">Cutoff is set to +48h</span>
      </div>

      {state.message && (
        <p
          role="status"
          className={`sm:col-span-2 rounded-lg border px-3 py-2 text-[12.5px] ${
            state.ok ? "border-ok/40 text-ok" : "border-bad/40 text-bad"
          }`}
        >
          {state.message}
        </p>
      )}
    </form>
  );
}
