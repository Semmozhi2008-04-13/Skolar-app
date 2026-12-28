import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";

export const dynamic = "force-dynamic";

export async function GET() {
  const storageStatus = getServerStorage().checkHealth();
  return NextResponse.json(storageStatus, {
    status: storageStatus.ok ? 200 : 503,
  });
}
