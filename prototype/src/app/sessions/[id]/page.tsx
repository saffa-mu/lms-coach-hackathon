"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { eventById } from "@/data/sessions";
import { ClassHub } from "@/components/classhub/ClassHub";

/** S5 · Class Hub: everything for one class in one place (also opens as a drawer from the Today strip). */
export default function ClassHubPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const ev = eventById(id);

  if (!ev) {
    return (
      <div className="mx-auto max-w-[640px] py-16 text-center">
        <h1 className="text-lg font-medium">We couldn&apos;t find that class.</h1>
        <p className="mt-2 text-sm text-text-5">It may have been rescheduled. Check your schedule for this week.</p>
        <Link href="/schedule" className="mt-4 inline-block text-sm font-medium text-accent">
          Open Schedule
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1040px] py-4">
      <button
        type="button"
        onClick={() => (window.history.length > 1 ? router.back() : router.push("/"))}
        className="mb-4 inline-flex items-center gap-1.5 rounded-md text-sm text-text-4 hover:text-text-1"
      >
        <ArrowLeft size={16} /> Back
      </button>
      <ClassHub ev={ev} layout="page" />
    </div>
  );
}
