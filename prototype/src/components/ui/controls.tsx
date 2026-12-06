"use client";

import { forwardRef } from "react";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";
import { CountBubble } from "@/components/ui/chips";

/* To-Do tab pill: height 35, radius 8, padding 9px 8px, 12px/500.
   Inactive: transparent + 0.8px --line-5 border + white text. Active: --accent bg + #000 text.
   Count bubble top-right. */
export function TabPill({
  active,
  count,
  children,
  onClick,
  isNew,
  id,
  controls,
  testId,
  onKeyDown,
}: {
  active: boolean;
  count?: number;
  children: React.ReactNode;
  onClick: () => void;
  isNew?: boolean;
  id?: string;
  controls?: string;
  testId?: string;
  onKeyDown?: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      tabIndex={active ? 0 : -1}
      onKeyDown={onKeyDown}
      data-testid={testId}
      id={id}
      aria-selected={active}
      aria-controls={controls}
      onClick={onClick}
      className={cn(
        "relative h-[35px] shrink-0 rounded-lg px-2 py-[9px] text-xs font-medium leading-none transition-colors",
        active ? "bg-accent text-black" : "border-[0.8px] border-line-5 text-text-1 hover:border-line-6",
      )}
    >
      {children}
      {isNew && (
        <span
          className={cn(
            "absolute -left-1.5 -top-1.5 rounded-sm px-[3px] text-[8px] font-bold leading-[12px]",
            active ? "bg-black text-accent" : "bg-accent text-black",
          )}
        >
          NEW
        </span>
      )}
      {count !== undefined && <CountBubble n={count} className="absolute -right-1.5 -top-1.5" />}
    </button>
  );
}

/* Segmented control (Day | Week | Month): track --inset, 0.8px --line-2 border, radius 30, padding 4.
   Item padding 6px 16px, radius 20, 12px. Active: --accent bg, black text. */
export function Segmented<T extends string>({
  value,
  options,
  onChange,
  label,
  className,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-[30px] border-[0.8px] border-line-2 bg-inset p-1", className)}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "rounded-[20px] px-4 py-1.5 text-xs leading-none transition-colors",
            value === o.value ? "bg-accent font-medium text-black" : "text-text-3 hover:text-text-1",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* Filter chip: radius 999, padding 8px 16px, 12px, 0.8px --line-1 border, --text-4 text, leading icon.
   Active: --accent border, --accent-08 bg, --accent text. */
export function FilterChip({
  active,
  icon: Icon,
  children,
  onClick,
}: {
  active: boolean;
  icon?: LucideIcon;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 rounded-full border-[0.8px] px-4 py-2 text-xs leading-none transition-colors",
        active ? "border-accent bg-accent-08 text-accent" : "border-line-1 text-text-4 hover:border-line-3",
      )}
    >
      {Icon && <Icon size={14} strokeWidth={1.5} aria-hidden />}
      {children}
    </button>
  );
}

type BtnProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
  icon?: LucideIcon;
};

/** Buttons say what they do. Primary = amber like Coach CTAs. */
export const Button = forwardRef<HTMLButtonElement, BtnProps>(function Button(
  { variant = "secondary", size = "md", icon: Icon, className, children, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-lg font-medium leading-none transition-colors disabled:cursor-not-allowed disabled:opacity-45",
        size === "md" ? "h-9 px-4 text-[13px]" : "h-8 px-3 text-xs",
        variant === "primary" && "bg-accent text-black hover:bg-[#f5c97f]",
        variant === "secondary" && "border-[0.8px] border-line-4 text-text-2 hover:border-line-6 hover:bg-chip",
        variant === "ghost" && "text-text-4 hover:bg-chip hover:text-text-1",
        variant === "danger" && "border-[0.8px] border-[#7a2a30] text-[#ff8a92] hover:bg-overdue",
        className,
      )}
      {...rest}
    >
      {Icon && <Icon size={size === "md" ? 16 : 14} strokeWidth={1.75} aria-hidden />}
      {children}
    </button>
  );
});

/** Panel: --panel bg, radius 8. */
export function Panel({ className, children, ...rest }: React.HTMLAttributes<HTMLElement> & { as?: "section" | "div" }) {
  return (
    <section className={cn("rounded-lg bg-panel", className)} {...rest}>
      {children}
    </section>
  );
}
