import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";

export const dynamic = "force-dynamic";

export async function GET() {
  const storageStatus = getServerStorage().checkHealth();
  return NextResponse.json(
    {
      ok: storageStatus.ok,
      service: "skolarx-nextjs",
      uptimeSeconds: Number(process.uptime().toFixed(1)),
      timestamp: new Date().toISOString(),
      storage: storageStatus,
    },
    { status: storageStatus.ok ? 200 : 503 },
  );
}
