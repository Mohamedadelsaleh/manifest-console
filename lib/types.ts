export type PortCode = string;

export type Port = {
  code: string;
  name: string;
  country: string;
  lat: number;
  lon: number;
  timezone: string;
  terminals: number;
  yardSlots: number;
  yardUsed: number;
  berths: number;
};

export type Vessel = {
  imo: string;
  name: string;
  flag: string;
  teu: number;
  loa: number;
  built: number;
};

export type VoyageStatus = "planned" | "loading" | "at_sea" | "berthed" | "completed" | "delayed";

export type VoyageCall = {
  port: string;
  arrive: string;
  depart: string;
  state: "done" | "current" | "next";
};

export type Voyage = {
  code: string;
  vesselImo: string;
  service: string;
  status: VoyageStatus;
  origin: string;
  destination: string;
  etd: string;
  eta: string;
  progress: number;
  teuBooked: number;
  teuCapacity: number;
  calls: VoyageCall[];
};

export type ContainerStatus =
  | "booked"
  | "gate_in"
  | "loaded"
  | "at_sea"
  | "discharged"
  | "customs"
  | "released"
  | "gate_out"
  | "on_hold";

export type Container = {
  number: string;
  type: "20GP" | "40GP" | "40HC" | "20RF" | "40RF";
  status: ContainerStatus;
  voyageCode: string | null;
  port: string | null;
  yardSlot: string | null;
  weightKg: number;
  cargo: string;
  shipper: string;
  consignee: string;
  freeDaysLeft: number;
  demurragePerDay: number;
  seal: string;
  temperatureC: number | null;
  lastEventAt: string;
  bookingRef: string | null;
};

export type EventKind =
  | "gate_in"
  | "loaded"
  | "departed"
  | "arrived"
  | "discharged"
  | "customs"
  | "hold"
  | "released"
  | "gate_out";

export type HandlingEvent = {
  id: string;
  containerNumber: string;
  kind: EventKind;
  at: string;
  place: string;
  note: string | null;
};

export type HoldSeverity = "low" | "medium" | "high";

export type Hold = {
  id: string;
  containerNumber: string;
  reason: string;
  severity: HoldSeverity;
  openedAt: string;
  owner: string;
  slaHours: number;
  acknowledged: boolean;
};

export type BookingStatus = "draft" | "confirmed" | "in_transit" | "delivered";

export type Booking = {
  ref: string;
  shipper: string;
  consignee: string;
  origin: string;
  destination: string;
  boxes: number;
  containerType: Container["type"];
  cutoff: string;
  status: BookingStatus;
  createdAt: string;
};
