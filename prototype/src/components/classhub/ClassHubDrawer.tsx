"use client";

import { useEffect, useId, useRef } from "react";
import Link from "next/link";
import { ExternalLink, X } from "lucide-react";
import { eventById } from "@/data/sessions";
import { ClassHub } from "@/components/classhub/ClassHub";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * S5 · Class Hub as a right-hand drawer, opened from the Today strip so you never lose the dashboard.
 * Traps focus, closes on Esc / backdrop / ✕, restores focus to the card. "Open full page" goes to /sessions/[id].
 * No transform or backdrop-filter on the panel: the nested "Raise attendance concern" dialog is position:fixed.
 */
export function ClassHubDrawer({ id, section, onClose }: { id: string | null; section?: string; onClose: () => void }) {
  const ev = id ? eventById(id) : undefined;
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  const open = !!ev;

  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    const node = ref.current;
    // Jump to the material the student clicked, else focus the close button.
    const target = section ? node?.querySelector<HTMLElement>(`#hub-${section}`) : null;
    if (target) {
      target.scrollIntoView({ block: "start" });
      target.setAttribute("tabindex", "-1");
      target.focus({ preventScroll: true });
    } else {
      node?.querySelector<HTMLElement>("[data-drawer-close]")?.focus();
    }

    const onKey = (e: KeyboardEvent) => {
      // A dialog opened inside the drawer handles its own keys.
      if (document.querySelectorAll('[role="dialog"][aria-modal="true"]').length > 1) return;
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === "Tab" && node) {
        const els = Array.from(node.querySelectorAll<HTMLElement>(FOCUSABLE));
        if (els.length === 0) return;
        const a = els[0];
        const b = els[els.length - 1];
        if (e.shiftKey && (document.activeElement === a || !node.contains(document.activeElement))) {
          e.preventDefault();
          b.focus();
        } else if (!e.shiftKey && (document.activeElement === b || !node.contains(document.activeElement))) {
          e.preventDefault();
          a.focus();
        }
      }
    };
    document.addEventListener("keydown", onKey, true);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = overflow;
      prev?.focus?.();
    };
  }, [open, id, section]);

  if (!ev) return null;

  return (
    <div
      className="fixed inset-0 z-[65] flex justify-end bg-black/60"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-testid="class-hub-drawer"
        className="drawer-in flex h-full w-full max-w-[520px] flex-col border-l-[0.8px] border-line-3 bg-panel shadow-[-16px_0_48px_rgba(0,0,0,0.6)]"
      >
        <div className="flex items-center gap-2 border-b-[0.8px] border-line-2 px-4 py-3">
          <h2 id={titleId} className="min-w-0 flex-1 truncate text-base font-medium text-text-1">
            Class Hub
          </h2>
          <Link
            href={`/sessions/${ev.id}`}
            data-testid="class-hub-full-page"
            className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-text-4 hover:bg-chip hover:text-text-1"
          >
            Open full page <ExternalLink size={13} strokeWidth={1.5} aria-hidden />
          </Link>
          <button
            type="button"
            aria-label="Close Class Hub"
            data-drawer-close
            data-testid="class-hub-close"
            onClick={onClose}
            className="rounded-md p-1.5 text-text-5 hover:bg-chip hover:text-text-1"
          >
            <X size={16} />
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto p-4">
          <ClassHub ev={ev} layout="drawer" />
        </div>
      </div>
    </div>
  );
}
