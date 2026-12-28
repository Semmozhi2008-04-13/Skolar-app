import { NextResponse } from "next/server";
import { DEMO_PROFILES, getServerStorage } from "@/lib/serverStorage";

export const dynamic = "force-dynamic";

export async function GET() {
  return NextResponse.json(getServerStorage().getState().auth);
}

export async function PUT(request: Request) {
  const body = (await request.json().catch(() => ({}))) as { userId?: string };
  const matched = DEMO_PROFILES.find((p) => p.id === body.userId);
  if (!matched) {
    return NextResponse.json(
      { error: "User profile not found." },
      { status: 404 },
    );
  }

  const auth = getServerStorage().update((state) => {
    state.auth.currentUser = matched;
    state.auth.availableProfiles = DEMO_PROFILES;
    return state.auth;
  });
  return NextResponse.json(auth);
}
