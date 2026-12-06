import { Suspense } from "react";
import type { Metadata } from "next";
import { CourseDetail } from "./CourseDetail";

export const metadata: Metadata = { title: "Course · Coach Today" };

export default function CoursePage() {
  return (
    <div className="py-4">
      <Suspense fallback={<div aria-busy="true" className="h-40 rounded-lg bg-panel" />}>
        <CourseDetail />
      </Suspense>
    </div>
  );
}
