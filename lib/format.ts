export const EGP = new Intl.NumberFormat("en-GB");

export function money(n: number): string {
  return "$" + EGP.format(Math.round(n));
}

export function kg(n: number): string {
  return EGP.format(n) + " kg";
}

export function shortDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short" });
}

export function dateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

export function relative(iso: string, now = Date.now()): string {
  const diff = new Date(iso).getTime() - now;
  const abs = Math.abs(diff);
  const mins = Math.round(abs / 60000);
  const hrs = Math.round(abs / 3600000);
  const days = Math.round(abs / 86400000);
  const span = days >= 1 ? `${days}d` : hrs >= 1 ? `${hrs}h` : `${mins}m`;
  return diff >= 0 ? `in ${span}` : `${span} ago`;
}

export const statusLabel: Record<string, string> = {
  booked: "Booked",
  gate_in: "Gated in",
  loaded: "Loaded",
  at_sea: "At sea",
  discharged: "Discharged",
  customs: "In customs",
  released: "Released",
  gate_out: "Gated out",
  on_hold: "On hold",
  planned: "Planned",
  loading: "Loading",
  berthed: "Berthed",
  completed: "Completed",
  delayed: "Delayed",
  draft: "Draft",
  confirmed: "Confirmed",
  in_transit: "In transit",
  delivered: "Delivered",
};

export function iso(offsetHours: number): string {
  return new Date(Date.now() + offsetHours * 3600_000).toISOString();
}
