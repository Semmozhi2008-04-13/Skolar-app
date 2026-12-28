"use client";

import { useRouter } from "next/navigation";
import { EmptyState } from "@/components/common/EmptyState";

export default function NotFoundPage() {
  const router = useRouter();

  return (
    <EmptyState
      title="Page not found"
      description="The page you requested does not exist in SkolarX."
      actionLabel="Go to Dashboard"
      onAction={() => router.push("/dashboard")}
    />
  );
}
