import { NextResponse } from "next/server";
import { getServerStorage } from "@/lib/serverStorage";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ learnerId: string; courseId: string }> },
) {
  const { learnerId, courseId } = await context.params;
  getServerStorage().update((state) => {
    state.progress.records = state.progress.records.filter(
      (item) => !(item.learnerId === learnerId && item.courseId === courseId),
    );
  });
  return new NextResponse(null, { status: 204 });
}
