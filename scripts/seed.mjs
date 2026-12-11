import { MongoClient } from "mongodb";
import { readFileSync } from "node:fs";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.includes("="))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

let seed = 20261211;
function rnd() {
  seed = (seed * 1103515245 + 12345) % 2147483648;
  return seed / 2147483648;
}
const pick = (a) => a[Math.floor(rnd() * a.length)];
const int = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const hours = (h) => new Date(Date.now() + h * 3600_000).toISOString();
const days = (d) => hours(d * 24);

const ports = [
  { code: "EGALX", name: "Alexandria", country: "Egypt", lat: 31.2, lon: 29.9, timezone: "Africa/Cairo", terminals: 3, yardSlots: 4200, yardUsed: 3210, berths: 9 },
  { code: "EGPSD", name: "Port Said", country: "Egypt", lat: 31.26, lon: 32.3, timezone: "Africa/Cairo", terminals: 2, yardSlots: 2800, yardUsed: 1740, berths: 6 },
  { code: "SGSIN", name: "Singapore", country: "Singapore", lat: 1.29, lon: 103.85, timezone: "Asia/Singapore", terminals: 5, yardSlots: 9800, yardUsed: 8120, berths: 18 },
  { code: "NLRTM", name: "Rotterdam", country: "Netherlands", lat: 51.95, lon: 4.14, timezone: "Europe/Amsterdam", terminals: 6, yardSlots: 11200, yardUsed: 7940, berths: 21 },
  { code: "CNSHA", name: "Shanghai", country: "China", lat: 31.23, lon: 121.47, timezone: "Asia/Shanghai", terminals: 7, yardSlots: 13400, yardUsed: 11610, berths: 24 },
  { code: "USLAX", name: "Los Angeles", country: "United States", lat: 33.74, lon: -118.27, timezone: "America/Los_Angeles", terminals: 4, yardSlots: 8600, yardUsed: 5310, berths: 12 },
  { code: "AEJEA", name: "Jebel Ali", country: "UAE", lat: 25.01, lon: 55.06, timezone: "Asia/Dubai", terminals: 3, yardSlots: 7400, yardUsed: 5880, berths: 14 },
  { code: "ESVLC", name: "Valencia", country: "Spain", lat: 39.44, lon: -0.31, timezone: "Europe/Madrid", terminals: 2, yardSlots: 3900, yardUsed: 2410, berths: 8 },
];

const vessels = [
  { imo: "9438291", name: "Ain Sokhna Express", flag: "Malta", teu: 14200, loa: 366, built: 2016 },
  { imo: "9726483", name: "Nile Meridian", flag: "Liberia", teu: 9800, loa: 300, built: 2018 },
  { imo: "9384710", name: "Alexandria Star", flag: "Panama", teu: 7600, loa: 274, built: 2011 },
  { imo: "9811204", name: "Red Sea Trader", flag: "Singapore", teu: 11800, loa: 328, built: 2020 },
  { imo: "9556612", name: "Delta Horizon", flag: "Greece", teu: 6400, loa: 255, built: 2013 },
  { imo: "9702388", name: "Cape Nador", flag: "Morocco", teu: 10400, loa: 315, built: 2019 },
];

const voyageSpecs = [
  { code: "MNF-2411E", vessel: "Ain Sokhna Express", service: "Med–Asia Loop 3", status: "at_sea", origin: "CNSHA", destination: "EGALX", etd: hours(-196), eta: hours(38), progress: 82, teuBooked: 12840, teuCapacity: 14200, calls: [["CNSHA", -196, -168, "done"], ["SGSIN", -120, -96, "done"], ["AEJEA", -34, -22, "done"], ["EGALX", 38, 62, "current"], ["NLRTM", 190, 224, "next"]] },
  { code: "MNF-2412W", vessel: "Nile Meridian", service: "Med–Asia Loop 3", status: "berthed", origin: "EGALX", destination: "NLRTM", etd: hours(-12), eta: hours(142), progress: 8, teuBooked: 8940, teuCapacity: 9800, calls: [["EGALX", -12, 10, "current"], ["ESVLC", 74, 92, "next"], ["NLRTM", 142, 176, "next"]] },
  { code: "MNF-2409E", vessel: "Red Sea Trader", service: "Red Sea Shuttle", status: "delayed", origin: "EGPSD", destination: "AEJEA", etd: hours(-80), eta: hours(26), progress: 64, teuBooked: 10420, teuCapacity: 11800, calls: [["EGPSD", -80, -58, "done"], ["EGALX", -40, -28, "done"], ["AEJEA", 26, 52, "current"]] },
  { code: "MNF-2415E", vessel: "Alexandria Star", service: "Levant Feeder", status: "loading", origin: "EGALX", destination: "ESVLC", etd: hours(9), eta: hours(118), progress: 0, teuBooked: 5120, teuCapacity: 7600, calls: [["EGALX", 9, 26, "current"], ["ESVLC", 118, 140, "next"]] },
  { code: "MNF-2418W", vessel: "Delta Horizon", service: "Med–Asia Loop 3", status: "planned", origin: "NLRTM", destination: "CNSHA", etd: hours(52), eta: hours(430), progress: 0, teuBooked: 3480, teuCapacity: 6400, calls: [["NLRTM", 52, 78, "next"], ["SGSIN", 300, 322, "next"], ["CNSHA", 430, 462, "next"]] },
  { code: "MNF-2406W", vessel: "Cape Nador", service: "Atlantic Bridge", status: "completed", origin: "USLAX", destination: "NLRTM", etd: hours(-320), eta: hours(-36), progress: 100, teuBooked: 9880, teuCapacity: 10400, calls: [["USLAX", -320, -290, "done"], ["NLRTM", -36, -8, "done"]] },
];

const voyages = voyageSpecs.map((v) => ({
  code: v.code,
  vesselImo: vessels.find((x) => x.name === v.vessel).imo,
  service: v.service,
  status: v.status,
  origin: v.origin,
  destination: v.destination,
  etd: v.etd,
  eta: v.eta,
  progress: v.progress,
  teuBooked: v.teuBooked,
  teuCapacity: v.teuCapacity,
  calls: v.calls.map(([port, a, d, state]) => ({ port, arrive: hours(a), depart: hours(d), state })),
}));

const shippers = ["Delta Cotton Export", "Cairo Textiles Group", "Nile Fresh Produce", "Alexandria Steel Works", "Suez Polymers", "Levant Home Trading", "Rotterdam Bulb Co.", "Anatolia Ceramics", "Gulf Auto Parts", "Marseille Wines SA"];
const consignees = ["Nile Retail Distribution", "Cairo Build Depot", "Mediterranean Foods", "Rotterdam Import BV", "Singapore Tech Assembly", "Levant Pharma", "Gulf Home Stores", "Valencia Fresh Markets", "LA Apparel Partners", "Anatolia Motors"];
const cargos = ["Cotton yarn, 640 bales", "Frozen strawberries, -18°C", "Ceramic tiles, palletised", "Auto spare parts, CKD", "Polypropylene granules", "Household textiles", "Citrus concentrate, chilled", "Pharmaceutical excipients", "Flat-pack furniture", "Bottled olive oil"];
const prefixes = ["MSCU", "CMAU", "HLXU", "ONEU", "EGHU", "SUDU", "TGHU", "TCLU"];
const types = ["20GP", "40GP", "40HC", "40HC", "40HC", "20RF", "40RF"];
const statuses = ["at_sea", "at_sea", "loaded", "discharged", "customs", "on_hold", "released", "gate_out", "gate_in", "booked"];

const containers = [];
const events = [];
const holds = [];
const usedNumbers = new Set();

for (let i = 0; i < 64; i++) {
  let number;
  do {
    number = `${pick(prefixes)} ${int(100000, 999999)}`;
  } while (usedNumbers.has(number));
  usedNumbers.add(number);

  const status = pick(statuses);
  const type = pick(types);
  const onVoyage = ["at_sea", "loaded", "discharged", "customs", "on_hold"].includes(status);
  const voyage = onVoyage ? pick(voyages.filter((v) => v.status !== "planned" && v.status !== "completed")) : null;
  const atPort = ["discharged", "customs", "on_hold", "released", "gate_out", "gate_in"].includes(status);
  const port = atPort ? pick(["EGALX", "EGALX", "EGPSD", "NLRTM", "ESVLC", "AEJEA"]) : null;
  const free = atPort ? int(-4, 12) : int(4, 14);
  const reefer = type.includes("RF");

  containers.push({
    number,
    type,
    status,
    voyageCode: voyage ? voyage.code : null,
    port,
    yardSlot: atPort ? `${pick(["A", "B", "C", "D"])}${int(1, 9)}-${int(1, 24)}-${int(1, 4)}` : null,
    weightKg: int(4200, 26800),
    cargo: reefer ? pick(["Frozen strawberries, -18°C", "Citrus concentrate, chilled", "Pharmaceutical excipients"]) : pick(cargos),
    shipper: pick(shippers),
    consignee: pick(consignees),
    freeDaysLeft: free,
    demurragePerDay: int(45, 120),
    seal: `SL${int(1000000, 9999999)}`,
    temperatureC: reefer ? pick([-18, -18, 2, 4]) : null,
    lastEventAt: hours(-int(1, 40)),
    bookingRef: `BK-${int(4100, 4300)}`,
  });

  const last = containers[containers.length - 1];
  const trail = [];
  if (["gate_in", "loaded", "at_sea", "discharged", "customs", "on_hold", "released", "gate_out"].includes(status)) {
    trail.push(["gate_in", hours(-int(120, 60)), last.shipper.slice(0, 22) + " depot"]);
  }
  if (["loaded", "at_sea", "discharged", "customs", "on_hold"].includes(status)) {
    trail.push(["loaded", hours(-int(60, 30)), "EGALX · berth 4"]);
    trail.push(["departed", hours(-int(30, 12)), "EGALX · atd"]);
  }
  if (["discharged", "customs", "on_hold", "released", "gate_out"].includes(status)) {
    trail.push(["arrived", hours(-int(12, 6)), (port ?? "EGALX") + " · ata"]);
    trail.push(["discharged", hours(-int(6, 2)), (port ?? "EGALX") + " · yard"]);
  }
  if (status === "customs") trail.push(["customs", hours(-int(2, 1)), (port ?? "EGALX") + " · customs"]);
  if (status === "on_hold") trail.push(["hold", hours(-int(6, 1)), (port ?? "EGALX") + " · inspection"]);
  if (status === "released") trail.push(["released", hours(-int(3, 1)), (port ?? "EGALX") + " · released"]);
  if (status === "gate_out") trail.push(["gate_out", hours(-int(3, 1)), (port ?? "EGALX") + " · gate 2"]);

  trail.forEach(([kind, at, place], idx) => {
    events.push({
      id: `${number.replace(/\s/g, "")}-${idx}`,
      containerNumber: number,
      kind,
      at,
      place,
      note: kind === "hold" ? "Line inspection requested" : null,
    });
  });

  if (status === "on_hold") {
    holds.push({
      id: `HLD-${int(7000, 7999)}`,
      containerNumber: number,
      reason: pick(["Customs inspection — HS code query", "Weight discrepancy against VGM", "Reefer temperature excursion logged", "Consignee credit hold", "Fumigation certificate missing", "Damaged door seal reported", "Phytosanitary certificate pending"]),
      severity: pick(["high", "medium", "medium", "low"]),
      openedAt: hours(-int(1, 30)),
      owner: pick(["Nadia Fahmy", "Omar Selim", "Yara Kamal", "Tarek Mansour"]),
      slaHours: pick([4, 8, 12, 24]),
      acknowledged: rnd() > 0.6,
    });
  }
}

const bookings = Array.from({ length: 9 }, (_, i) => ({
  ref: `BK-${4180 + i * 6}`,
  shipper: pick(shippers),
  consignee: pick(consignees),
  origin: pick(["EGALX", "EGPSD", "NLRTM", "CNSHA"]),
  destination: pick(["NLRTM", "ESVLC", "SGSIN", "AEJEA"]),
  boxes: int(1, 6),
  containerType: pick(types),
  cutoff: hours(int(-6, 96)),
  status: pick(["draft", "confirmed", "confirmed", "in_transit", "delivered"]),
  createdAt: hours(-int(2, 120)),
}));

const client = new MongoClient(env.MONGODB_URI);
await client.connect();
const db = client.db(env.MONGODB_DB || "manifest");
for (const c of ["ports", "vessels", "voyages", "containers", "events", "holds", "bookings"]) {
  await db.collection(c).deleteMany({});
}
await db.collection("ports").insertMany(ports);
await db.collection("vessels").insertMany(vessels);
await db.collection("voyages").insertMany(voyages);
await db.collection("containers").insertMany(containers);
await db.collection("events").insertMany(events);
if (holds.length) await db.collection("holds").insertMany(holds);
await db.collection("bookings").insertMany(bookings);

const counts = {
  ports: await db.collection("ports").countDocuments(),
  vessels: await db.collection("vessels").countDocuments(),
  voyages: await db.collection("voyages").countDocuments(),
  containers: await db.collection("containers").countDocuments(),
  events: await db.collection("events").countDocuments(),
  holds: await db.collection("holds").countDocuments(),
  bookings: await db.collection("bookings").countDocuments(),
};
console.log("seeded", JSON.stringify(counts));
await client.close();
