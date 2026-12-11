import { MongoClient, type Db } from "mongodb";

const uri = process.env.MONGODB_URI;
const dbName = process.env.MONGODB_DB ?? "manifest";

declare global {
  // eslint-disable-next-line no-var
  var __manifestClient: MongoClient | undefined;
}

export async function getDb(): Promise<Db> {
  if (!uri) throw new Error("MONGODB_URI is not set");
  if (!global.__manifestClient) {
    global.__manifestClient = new MongoClient(uri, {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 8000,
    });
    await global.__manifestClient.connect();
  }
  return global.__manifestClient.db(dbName);
}

export const collections = {
  ports: "ports",
  vessels: "vessels",
  voyages: "voyages",
  containers: "containers",
  events: "events",
  holds: "holds",
  bookings: "bookings",
} as const;
