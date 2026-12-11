import { MongoClient } from "mongodb";
import { readFileSync } from "node:fs";
const env = Object.fromEntries(readFileSync(".env.local","utf8").split("\n").filter(l=>l.includes("=")).map(l=>{const i=l.indexOf("=");return [l.slice(0,i).trim(), l.slice(i+1).trim()];}));
const c = new MongoClient(env.MONGODB_URI, { serverSelectionTimeoutMS: 12000 });
await c.connect();
const db = c.db("manifest");
console.log("containers", await db.collection("containers").countDocuments());
const r = await db.collection("_probe").insertOne({ at: new Date().toISOString(), note: "role scope probe" });
console.log("write ok", !!r.insertedId);
await db.collection("_probe").deleteOne({ _id: r.insertedId });
console.log("delete ok");
try { await c.db("berth").collection("containers").findOne({}); console.log("CROSS-DB READ ALLOWED (bad)"); }
catch (e) { console.log("cross-db blocked:", e.codeName || e.message.slice(0,60)); }
await c.close();
