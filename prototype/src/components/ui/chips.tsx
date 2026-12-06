import { BarChart3, CheckCircle2, Clock, FileText, Info, MessageSquareText, ThumbsUp, type LucideIcon } from "lucide-react";
import type { ItemType } from "@/data/tasks";
import { cn } from "@/lib/cn";

/* Type tag: outline pill, radius 999, padding 6px 12px, 0.8px --line-3 border, 12px/600, icon + label in type colour. */
const TYPE_STYLE: Record<ItemType, { color: string; Icon: LucideIcon }> = {
  Assignment: { color: "var(--type-assignment)", Icon: FileText },
  Quiz: { color: "var(--type-assignment)", Icon: MessageSquareText },
  Form: { color: "var(--type-assignment)", Icon: FileText },
  "Coach Form": { color: "var(--type-coachform)", Icon: ThumbsUp },
  Metrics: { color: "var(--type-metrics)", Icon: BarChart3 },
};

export function TypeTag({ type, className }: { type: ItemType; className?: string }) {
  const { color, Icon } = TYPE_STYLE[type];
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-full border-[0.8px] border-line-3 px-3 py-1.5 text-xs font-semibold leading-none",
        className,
      )}
      style={{ color }}
    >
      <Icon size={13} strokeWidth={1.75} aria-hidden />
      {type}
    </span>
  );
}

/* Due chip: --chip bg, --text-3 text, radius 20, padding 6px 12px, 12px, clock icon. Overdue variant: --overdue bg. */
export type ChipTone = "neutral" | "overdue" | "done" | "optional" | "quiet" | "accent";

export function DueChip({
  children,
  tone = "neutral",
  icon,
  className,
}: {
  children: React.ReactNode;
  tone?: ChipTone;
  icon?: LucideIcon;
  className?: string;
}) {
  const Icon = icon ?? (tone === "done" ? CheckCircle2 : tone === "quiet" ? Info : Clock);
  return (
    <span
      className={cn(
        "inline-flex w-fit items-center gap-1.5 rounded-[20px] px-3 py-1.5 text-xs leading-none",
        tone === "neutral" && "bg-chip text-text-3",
        tone === "overdue" && "bg-overdue text-text-3",
        tone === "done" && "bg-[rgba(0,193,160,0.12)] text-green",
        tone === "optional" && "bg-chip text-text-5",
        tone === "quiet" && "bg-inset text-text-4 border-[0.8px] border-line-2",
        tone === "accent" && "bg-accent text-black font-medium",
        className,
      )}
    >
      <Icon size={13} strokeWidth={1.75} aria-hidden />
      {children}
    </span>
  );
}

/* Soft amber tag: --accent-10 bg, --accent text, radius 100, padding 2–4px 8px, 12px. */
export function SoftTag({ children, className, title }: { children: React.ReactNode; className?: string; title?: string }) {
  return (
    <span
      title={title}
      className={cn("inline-flex w-fit items-center gap-1 rounded-[100px] bg-accent-10 px-2 py-[3px] text-xs leading-none text-accent", className)}
    >
      {children}
    </span>
  );
}

/* Count bubble for tabs: --inset bg, radius 8, height 14. */
export function CountBubble({ n, className }: { n: number | string; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-[14px] min-w-[14px] items-center justify-center rounded-lg bg-inset px-1 text-[10px] font-medium leading-none text-text-1",
        className,
      )}
    >
      {n}
    </span>
  );
}

/* Initials avatar */
export function Avatar({ name, size = 28, className, title }: { name: string; size?: number; className?: string; title?: string }) {
  const ini = name.split(" ").map((p) => p[0]).slice(0, 2).join("").toUpperCase();
  return (
    <span
      title={title ?? name}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full border-[0.8px] border-line-4 bg-chip font-semibold text-text-2",
        className,
      )}
      style={{ width: size, height: size, fontSize: Math.round(size * 0.38) }}
    >
      {ini}
    </span>
  );
}
