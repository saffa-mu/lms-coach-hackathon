"use client";

import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronUp, ThumbsUp } from "lucide-react";
import { useApp } from "@/lib/store";

/**
 * "Current Coach" replay of the blocking Action Required modal (seen on mobile, 6 Dec).
 * Opens on every dashboard load in Before mode; "Skip for Now" doesn't stick.
 */
export function BeforeModal() {
  const { state, ready } = useApp();
  const pathname = usePathname();
  const router = useRouter();
  const [skippedFor, setSkippedFor] = useState<string | null>(null);

  // key on mode so switching back to "Current Coach" re-opens it, like the real thing
  const visitKey = `${state.mode}`;
  const open = ready && state.mode === "before" && pathname === "/" && skippedFor !== visitKey;
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[75] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm" data-testid="action-required-modal">
      <div role="alertdialog" aria-modal="true" aria-labelledby="ar-title" className="w-full max-w-[400px] rounded-2xl bg-[#1A1A1A] p-5 text-center">
        <h2 id="ar-title" className="text-lg font-medium text-text-1">Action Required</h2>
        <p className="mt-1 text-[13px] text-text-4">
          You have <b className="text-text-1">1 non-mandatory tasks</b> to resolve today.
        </p>
        <div className="mt-5 rounded-xl bg-[#111] p-3 text-left">
          <div className="flex items-center justify-between px-1 pb-2 text-sm text-text-2">
            <span>Non - Mandatory</span>
            <span className="flex items-center gap-2">1 <ChevronUp size={14} /></span>
          </div>
          <div className="flex items-center gap-3 rounded-lg border-[0.8px] border-line-2 p-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-chip"><ThumbsUp size={15} /></span>
            <div>
              <p className="text-[13px] font-medium text-text-1">Coach Form</p>
              <p className="text-xs text-text-5">1 coach form to fill</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              setSkippedFor(visitKey);
              router.push("/forms");
            }}
            className="rounded-lg bg-accent px-4 py-2.5 text-xs font-medium text-black"
          >
            Start Non-Mandatory Tasks (1)
          </button>
          <button
            type="button"
            onClick={() => setSkippedFor(visitKey)}
            className="rounded-lg border-[0.8px] border-line-5 px-4 py-2.5 text-xs font-medium text-text-1"
          >
            Skip for Now
          </button>
        </div>
      </div>
    </div>
  );
}
