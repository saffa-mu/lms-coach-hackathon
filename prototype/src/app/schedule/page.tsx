import { Suspense } from "react";
import type { Metadata } from "next";
import { ScheduleSkeleton } from "@/components/calendar/ScheduleCard";
import { SchedulePageClient } from "./SchedulePageClient";

export const metadata: Metadata = { title: "Schedule · Coach Today" };

export default function SchedulePage() {
  return (
    <div className="py-4">
      <Suspense fallback={<ScheduleSkeleton />}>
        <SchedulePageClient />
      </Suspense>
    </div>
  );
}
