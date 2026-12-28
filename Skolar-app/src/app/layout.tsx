import type { Metadata } from "next";
import type { ReactNode } from "react";
import { SkolarProviders } from "@/components/providers/SkolarProviders";
import "../index.css";

export const metadata: Metadata = {
  title: "SkolarX",
  description:
    "Modern course authoring, curriculum management, and interactive learning platform.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <SkolarProviders>{children}</SkolarProviders>
      </body>
    </html>
  );
}
