"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getDb, collections } from "./db";
import type { Booking, Container, HandlingEvent, Hold } from "./types";

function revalidateAll(number?: string) {
  revalidatePath("/");
  revalidatePath("/voyages");
  revalidatePath("/containers");
  revalidatePath("/exceptions");
  revalidatePath("/bookings");
  revalidatePath("/ports");
  if (number) revalidatePath(`/containers/${encodeURIComponent(number)}`);
}

const bookingSchema = z.object({
  shipper: z.string().trim().min(2, "Shipper is required").max(80),
  consignee: z.string().trim().min(2, "Consignee is required").max(80),
  origin: z.string().trim().length(5, "Pick an origin port"),
  destination: z.string().trim().length(5, "Pick a destination port"),
  boxes: z.coerce.number().int().min(1, "At least one box").max(12, "Up to 12 boxes per booking"),
  containerType: z.enum(["20GP", "40GP", "40HC", "20RF", "40RF"]),
  cargo: z.string().trim().min(3, "Describe the cargo").max(120),
});

export type ActionState = { ok: boolean; message: string };

function boxNumber(seq: number): string {
  const prefixes = ["MSCU", "CMAU", "HLXU", "ONEU", "EGHU", "SUDU"];
  const prefix = prefixes[seq % prefixes.length];
  const digits = String(100000 + ((Date.now() + seq * 7919) % 899999));
  return `${prefix} ${digits}`;
}

export async function createBooking(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const parsed = bookingSchema.safeParse({
    shipper: formData.get("shipper"),
    consignee: formData.get("consignee"),
    origin: formData.get("origin"),
    destination: formData.get("destination"),
    boxes: formData.get("boxes"),
    containerType: formData.get("containerType"),
    cargo: formData.get("cargo"),
  });

  if (!parsed.success) {
    return { ok: false, message: parsed.error.issues[0]?.message ?? "Check the form and try again" };
  }

  const db = await getDb();
  const data = parsed.data;
  const seq = (await db.collection(collections.bookings).countDocuments()) + 1;
  const ref = `BK-${4300 + seq}`;
  const now = new Date().toISOString();

  const booking: Booking = {
    ref,
    shipper: data.shipper,
    consignee: data.consignee,
    origin: data.origin,
    destination: data.destination,
    boxes: data.boxes,
    containerType: data.containerType,
    cutoff: new Date(Date.now() + 48 * 3600_000).toISOString(),
    status: "confirmed",
    createdAt: now,
  };

  const boxes: Container[] = Array.from({ length: data.boxes }, (_, i) => ({
    number: boxNumber(seq + i),
    type: data.containerType,
    status: "booked",
    voyageCode: null,
    port: data.origin,
    yardSlot: null,
    weightKg: 18000,
    cargo: data.cargo,
    shipper: data.shipper,
    consignee: data.consignee,
    freeDaysLeft: 7,
    demurragePerDay: 65,
    seal: `SL${Date.now().toString().slice(-7)}`,
    temperatureC: data.containerType.includes("RF") ? -18 : null,
    lastEventAt: now,
    bookingRef: ref,
  }));

  await db.collection<Booking>(collections.bookings).insertOne({ ...booking });
  await db.collection<Container>(collections.containers).insertMany(boxes);
  await db.collection<HandlingEvent>(collections.events).insertMany(
    boxes.map((b, i) => ({
      id: `${b.number.replace(/\s/g, "")}-booking-${i}`,
      containerNumber: b.number,
      kind: "gate_in" as const,
      at: now,
      place: `${data.origin} · booking desk`,
      note: `Booking ${ref} confirmed`,
    })),
  );

  revalidateAll();
  return {
    ok: true,
    message: `${ref} confirmed · ${boxes.length} ${data.containerType} box${boxes.length > 1 ? "es" : ""} added to the manifest`,
  };
}

export async function placeHold(formData: FormData): Promise<void> {
  const number = String(formData.get("number") ?? "");
  const reason = String(formData.get("reason") ?? "Manual operations hold");
  const severity = String(formData.get("severity") ?? "medium") as Hold["severity"];
  if (!number) return;

  const db = await getDb();
  const now = new Date().toISOString();
  const hold: Hold = {
    id: `HLD-${Math.floor(8000 + Math.random() * 900)}`,
    containerNumber: number,
    reason,
    severity,
    openedAt: now,
    owner: "Ops desk",
    slaHours: severity === "high" ? 4 : severity === "medium" ? 8 : 24,
    acknowledged: false,
  };

  await db.collection<Hold>(collections.holds).insertOne({ ...hold });
  await db.collection<Container>(collections.containers).updateOne({ number }, { $set: { status: "on_hold", lastEventAt: now } });
  await db.collection<HandlingEvent>(collections.events).insertOne({
    id: `${number.replace(/\s/g, "")}-hold-${Date.now()}`,
    containerNumber: number,
    kind: "hold",
    at: now,
    place: "Operations desk",
    note: reason,
  });

  revalidateAll(number);
}

export async function releaseHold(formData: FormData): Promise<void> {
  const number = String(formData.get("number") ?? "");
  if (!number) return;
  const db = await getDb();
  const now = new Date().toISOString();
  await db.collection<Hold>(collections.holds).deleteMany({ containerNumber: number });
  await db.collection<Container>(collections.containers).updateOne(
    { number },
    { $set: { status: "released", lastEventAt: now } },
  );
  await db.collection<HandlingEvent>(collections.events).insertOne({
    id: `${number.replace(/\s/g, "")}-released-${Date.now()}`,
    containerNumber: number,
    kind: "released",
    at: now,
    place: "Operations desk",
    note: "Hold released by ops",
  });
  revalidateAll(number);
}

export async function gateOut(formData: FormData): Promise<void> {
  const number = String(formData.get("number") ?? "");
  if (!number) return;
  const db = await getDb();
  const now = new Date().toISOString();
  await db.collection<Container>(collections.containers).updateOne(
    { number },
    { $set: { status: "gate_out", lastEventAt: now, yardSlot: null } },
  );
  await db.collection<HandlingEvent>(collections.events).insertOne({
    id: `${number.replace(/\s/g, "")}-gateout-${Date.now()}`,
    containerNumber: number,
    kind: "gate_out",
    at: now,
    place: "Gate 2",
    note: "Released to consignee",
  });
  revalidateAll(number);
}

export async function extendFreeTime(formData: FormData): Promise<void> {
  const number = String(formData.get("number") ?? "");
  const daysToAdd = Number(formData.get("days") ?? 3);
  if (!number || !Number.isFinite(daysToAdd)) return;
  const db = await getDb();
  const now = new Date().toISOString();
  await db.collection<Container>(collections.containers).updateOne(
    { number },
    { $inc: { freeDaysLeft: daysToAdd }, $set: { lastEventAt: now } },
  );
  await db.collection<HandlingEvent>(collections.events).insertOne({
    id: `${number.replace(/\s/g, "")}-extend-${Date.now()}`,
    containerNumber: number,
    kind: "customs",
    at: now,
    place: "Line desk",
    note: `Free time extended by ${daysToAdd} days`,
  });
  revalidateAll(number);
}

export async function acknowledgeHold(formData: FormData): Promise<void> {
  const id = String(formData.get("holdId") ?? "");
  if (!id) return;
  const db = await getDb();
  await db.collection<Hold>(collections.holds).updateOne({ id }, { $set: { acknowledged: true } });
  revalidateAll();
}
