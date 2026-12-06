import Link from "next/link";
import type { ItemType } from "@/data/tasks";
import { TypeTag } from "@/components/ui/chips";
import { cn } from "@/lib/cn";

/**
 * Coach list card: --card bg, radius 6, padding 16, gap 8.
 * Order inside: type tag → course (12px --text-5) → title (14px/500 --text-2) → chips row.
 */
export function ListCard({
  type,
  course,
  title,
  chips,
  footer,
  href,
  testId,
  className,
  children,
}: {
  type: ItemType;
  course?: string;
  title: string;
  chips?: React.ReactNode;
  footer?: React.ReactNode;
  href?: string;
  testId?: string;
  className?: string;
  children?: React.ReactNode;
}) {
  const body = (
    <>
      <TypeTag type={type} />
      {course ? <p className="truncate text-xs text-text-5">{course}</p> : null}
      <p className="text-sm font-medium leading-[1.3] text-text-2">{title}</p>
      {chips ? <div className="flex flex-wrap items-center gap-2">{chips}</div> : null}
      {footer}
    </>
  );

  const base = cn("relative flex flex-col gap-2 rounded-md bg-card p-4", className);

  if (href) {
    return (
      <div className={cn(base, "transition-colors hover:bg-[#18181c]")} data-testid={testId}>
        <Link
          href={href}
          className="flex flex-col gap-2 rounded-sm after:absolute after:inset-0 after:rounded-md after:content-['']"
        >
          {body}
        </Link>
        {children ? <div className="relative z-[1]">{children}</div> : null}
      </div>
    );
  }

  return (
    <div className={base} data-testid={testId}>
      {body}
      {children}
    </div>
  );
}

/** A quiet one-line status row used below lists (e.g. "Taken in class: result pending"). */
export function QuietLine({
  icon: Icon,
  children,
  testId,
}: {
  icon: React.ComponentType<{ size?: number; strokeWidth?: number; className?: string; "aria-hidden"?: boolean }>;
  children: React.ReactNode;
  testId?: string;
}) {
  return (
    <div data-testid={testId} className="flex items-start gap-2 rounded-md border-[0.8px] border-line-2 px-3 py-2.5 text-xs leading-[1.4] text-text-4">
      <Icon size={14} strokeWidth={1.5} className="mt-px shrink-0 text-text-5" aria-hidden />
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** Empty state inside the panel. */
export function EmptyState({ title, hint, action }: { title: string; hint?: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-md bg-card px-4 py-8 text-center">
      <p className="text-sm font-medium text-text-2">{title}</p>
      {hint ? <p className="max-w-[260px] text-xs leading-[1.45] text-text-5">{hint}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}
