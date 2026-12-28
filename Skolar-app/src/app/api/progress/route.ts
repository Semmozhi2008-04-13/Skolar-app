import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json({
    records: getServerStorage().getState().progress.records,
  });
}
