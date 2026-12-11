import { NextResponse } from "next/server";
import { getContainers } from "@/lib/queries";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const boxes = await getContainers({
    q: url.searchParams.get("q") ?? undefined,
    status: url.searchParams.get("status") ?? undefined,
    port: url.searchParams.get("port") ?? undefined,
    sort: (url.searchParams.get("sort") as "number" | "free" | "weight") ?? undefined,
  });
  return NextResponse.json({ count: boxes.length, containers: boxes });
}
