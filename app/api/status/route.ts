import { NextResponse } from "next/server";
import { getDb, collections } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const db = await getDb();
    const counts: Record<string, number> = {};
    for (const key of Object.keys(collections) as (keyof typeof collections)[]) {
      counts[key] = await db.collection(collections[key]).countDocuments();
    }
    return NextResponse.json({
      ok: true,
      service: "manifest",
      database: db.databaseName,
      at: new Date().toISOString(),
      counts,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, service: "manifest", error: error instanceof Error ? error.message : "unknown" },
      { status: 500 },
    );
  }
}
