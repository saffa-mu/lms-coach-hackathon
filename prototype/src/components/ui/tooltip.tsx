"use client";

import { useEffect, useId, useRef, useState } from "react";
import { cn } from "@/lib/cn";

/** Hover/focus tooltip. Wrap a single focusable trigger. */
export function Tooltip({
  label,
  children,
  side = "top",
  className,
}: {
  label: React.ReactNode;
  children: React.ReactNode;
  side?: "top" | "bottom" | "right" | "left";
  className?: string;
}) {
  return (
    <span className={cn("group/tt relative inline-flex", className)}>
      {children}
      <span
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-[60] w-max max-w-[260px] rounded-md border-[0.8px] border-line-3 bg-[#0B0B0D] px-2.5 py-1.5 text-xs leading-[1.35] text-text-2 opacity-0 shadow-lg transition-opacity duration-100",
          "group-hover/tt:opacity-100 group-focus-within/tt:opacity-100",
          side === "top" && "bottom-[calc(100%+6px)] left-1/2 -translate-x-1/2",
          side === "bottom" && "left-1/2 top-[calc(100%+6px)] -translate-x-1/2",
          side === "right" && "left-[calc(100%+8px)] top-1/2 -translate-y-1/2",
          side === "left" && "right-[calc(100%+8px)] top-1/2 -translate-y-1/2",
        )}
      >
        {label}
      </span>
    </span>
  );
}

/** Click-to-open popover (closes on Esc / outside click). */
export function Popover({
  trigger,
  children,
  align = "start",
  side = "bottom",
  label,
  className,
  panelClassName,
}: {
  trigger: (props: { open: boolean; toggle: () => void; id: string }) => React.ReactNode;
  children: React.ReactNode | ((close: () => void) => React.ReactNode);
  align?: "start" | "end" | "center";
  side?: "bottom" | "top";
  label: string;
  className?: string;
  panelClassName?: string;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <span ref={ref} className={cn("relative inline-flex", className)}>
      {trigger({ open, toggle: () => setOpen((o) => !o), id })}
      {open && (
        <div
          id={id}
          role="dialog"
          aria-label={label}
          className={cn(
            "absolute z-[65] w-[320px] rounded-lg border-[0.8px] border-line-3 bg-panel p-4 text-left text-sm text-text-3 shadow-[0_12px_32px_rgba(0,0,0,0.6)]",
            side === "bottom" ? "top-[calc(100%+8px)]" : "bottom-[calc(100%+8px)]",
            align === "start" && "left-0",
            align === "end" && "right-0",
            align === "center" && "left-1/2 -translate-x-1/2",
            panelClassName,
          )}
        >
          {typeof children === "function" ? children(close) : children}
        </div>
      )}
    </span>
  );
}
