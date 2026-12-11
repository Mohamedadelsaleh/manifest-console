import { getDb, collections } from "./db";
import type {
  Booking,
  Container,
  ContainerStatus,
  HandlingEvent,
  Hold,
  Port,
  Vessel,
  Voyage,
} from "./types";

export type Overview = {
  boxesMoving: number;
  boxesOnHold: number;
  activeVoyages: number;
  delayedVoyages: number;
  demurrageExposure: number;
  demurrageBoxes: number;
  yardPct: number;
  freeTimeCritical: number;
  teuBooked: number;
  teuCapacity: number;
  bookingsOpen: number;
  eventsToday: number;
};

export async function getPorts(): Promise<Port[]> {
  const db = await getDb();
  return db.collection<Port>(collections.ports).find({}, { projection: { _id: 0 } }).sort({ code: 1 }).toArray();
}

export async function getVessels(): Promise<Vessel[]> {
  const db = await getDb();
  return db.collection<Vessel>(collections.vessels).find({}, { projection: { _id: 0 } }).sort({ name: 1 }).toArray();
}

export async function getVoyages(): Promise<Voyage[]> {
  const db = await getDb();
  return db
    .collection<Voyage>(collections.voyages)
    .find({}, { projection: { _id: 0 } })
    .sort({ eta: 1 })
    .toArray();
}

export async function getVoyage(code: string): Promise<Voyage | null> {
  const db = await getDb();
  return db.collection<Voyage>(collections.voyages).findOne({ code }, { projection: { _id: 0 } });
}

export async function getVoyageContainers(code: string): Promise<Container[]> {
  const db = await getDb();
  return db
    .collection<Container>(collections.containers)
    .find({ voyageCode: code }, { projection: { _id: 0 } })
    .sort({ number: 1 })
    .toArray();
}

export type ContainerFilter = {
  q?: string;
  status?: string;
  port?: string;
  sort?: "number" | "free" | "weight";
};

export async function getContainers(filter: ContainerFilter = {}): Promise<Container[]> {
  const db = await getDb();
  const where: Record<string, unknown> = {};
  if (filter.status && filter.status !== "all") where.status = filter.status as ContainerStatus;
  if (filter.port && filter.port !== "all") where.port = filter.port;
  if (filter.q) {
    const rx = new RegExp(filter.q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
    where.$or = [
      { number: rx },
      { cargo: rx },
      { shipper: rx },
      { consignee: rx },
      { seal: rx },
      { voyageCode: rx },
    ];
  }
  const sort: Record<string, 1 | -1> =
    filter.sort === "free" ? { freeDaysLeft: 1 } : filter.sort === "weight" ? { weightKg: -1 } : { number: 1 };
  return db
    .collection<Container>(collections.containers)
    .find(where, { projection: { _id: 0 } })
    .sort(sort)
    .limit(120)
    .toArray();
}

export async function getContainer(number: string): Promise<Container | null> {
  const db = await getDb();
  return db.collection<Container>(collections.containers).findOne({ number }, { projection: { _id: 0 } });
}

export async function getContainerEvents(number: string): Promise<HandlingEvent[]> {
  const db = await getDb();
  return db
    .collection<HandlingEvent>(collections.events)
    .find({ containerNumber: number }, { projection: { _id: 0 } })
    .sort({ at: -1 })
    .toArray();
}

export async function getHolds(): Promise<Hold[]> {
  const db = await getDb();
  return db.collection<Hold>(collections.holds).find({}, { projection: { _id: 0 } }).sort({ openedAt: -1 }).toArray();
}

export async function getHoldFor(number: string): Promise<Hold | null> {
  const db = await getDb();
  return db.collection<Hold>(collections.holds).findOne({ containerNumber: number }, { projection: { _id: 0 } });
}

export async function getBookings(): Promise<Booking[]> {
  const db = await getDb();
  return db.collection<Booking>(collections.bookings).find({}, { projection: { _id: 0 } }).sort({ createdAt: -1 }).toArray();
}

export async function getAttention(): Promise<Container[]> {
  const db = await getDb();
  return db
    .collection<Container>(collections.containers)
    .find(
      { $or: [{ status: "on_hold" }, { freeDaysLeft: { $lte: 2 } }] },
      { projection: { _id: 0 } },
    )
    .sort({ freeDaysLeft: 1 })
    .limit(7)
    .toArray();
}

export async function getOverview(): Promise<Overview> {
  const db = await getDb();
  const containers = db.collection<Container>(collections.containers);
  const voyages = db.collection<Voyage>(collections.voyages);
  const ports = db.collection<Port>(collections.ports);
  const holds = db.collection<Hold>(collections.holds);
  const events = db.collection<HandlingEvent>(collections.events);
  const bookings = db.collection<Booking>(collections.bookings);
  const dayStart = new Date();
  dayStart.setHours(0, 0, 0, 0);

  const [moving, onHold, demurrage, voyageAgg, yardAgg, critical, bookingOpen, todayEvents] = await Promise.all([
    containers.countDocuments({ status: { $in: ["loaded", "at_sea", "discharged", "customs"] } }),
    holds.countDocuments({ acknowledged: false }),
    containers
      .aggregate<{ exposure: number; boxes: number }>([
        { $match: { freeDaysLeft: { $lte: 0 } } },
        { $group: { _id: null, exposure: { $sum: "$demurragePerDay" }, boxes: { $sum: 1 } } },
      ])
      .toArray(),
    voyages
      .aggregate<{ active: number; delayed: number; teuBooked: number; teuCapacity: number }>([
        { $match: { status: { $in: ["loading", "at_sea", "berthed", "delayed"] } } },
        {
          $group: {
            _id: null,
            active: { $sum: 1 },
            delayed: { $sum: { $cond: [{ $eq: ["$status", "delayed"] }, 1, 0] } },
            teuBooked: { $sum: "$teuBooked" },
            teuCapacity: { $sum: "$teuCapacity" },
          },
        },
      ])
      .toArray(),
    ports
      .aggregate<{ used: number; slots: number }>([
        { $group: { _id: null, used: { $sum: "$yardUsed" }, slots: { $sum: "$yardSlots" } } },
      ])
      .toArray(),
    containers.countDocuments({ freeDaysLeft: { $gte: 0, $lte: 2 } }),
    bookings.countDocuments({ status: { $in: ["draft", "confirmed"] } }),
    events.countDocuments({ at: { $gte: dayStart.toISOString() } }),
  ]);

  const v = voyageAgg[0] ?? { active: 0, delayed: 0, teuBooked: 0, teuCapacity: 0 };
  const y = yardAgg[0] ?? { used: 0, slots: 1 };

  return {
    boxesMoving: moving,
    boxesOnHold: onHold,
    activeVoyages: v.active,
    delayedVoyages: v.delayed,
    demurrageExposure: demurrage[0]?.exposure ?? 0,
    demurrageBoxes: demurrage[0]?.boxes ?? 0,
    yardPct: y.slots ? Math.round((y.used / y.slots) * 100) : 0,
    freeTimeCritical: critical,
    teuBooked: v.teuBooked,
    teuCapacity: v.teuCapacity,
    bookingsOpen: bookingOpen,
    eventsToday: todayEvents,
  };
}

export async function getVessel(imo: string): Promise<Vessel | null> {
  const db = await getDb();
  return db.collection<Vessel>(collections.vessels).findOne({ imo }, { projection: { _id: 0 } });
}
