"use client";

import { useState } from "react";
import { EyeOff, PenLine, RotateCcw, UserX } from "lucide-react";
import { useApp } from "@/lib/store";
import { deriveForms, type DerivedForm } from "@/lib/rank";
import { dueLabel } from "@/lib/dates";
import { useToast } from "@/components/ui/toast";
import { Button } from "@/components/ui/controls";
import { DueChip } from "@/components/ui/chips";
import { ListCard } from "@/components/todo/ListCard";
import { cn } from "@/lib/cn";

/**
 * S2 · Forms. One list used in the To-Do panel's Forms tab and on /forms.
 * Required first (red only if actually past due). Optional never red, never blocking.
 * "I didn't attend" removes event feedback forms with a 5 s Undo toast.
 */
export function FormsList({ variant = "panel" }: { variant?: "panel" | "page" }) {
  const { state, update } = useApp();
  const { show } = useToast();
  const [showHidden, setShowHidden] = useState(false);
  // Restores of auto-hidden forms (events you didn't attend) persist via state.restoredForms.
  const forms = deriveForms(state);
  const required = forms.filter((f) => f.required && !f.hidden);
  const optional = forms.filter((f) => !f.required && !f.hidden);
  const hidden = forms.filter((f) => f.hidden);

  const fill = (f: DerivedForm) => {
    update((s) => ({ filledForms: s.filledForms.includes(f.id) ? s.filledForms : [...s.filledForms, f.id] }));
    show({
      message: `Submitted: ${f.title}`,
      undo: () => update((s) => ({ filledForms: s.filledForms.filter((x) => x !== f.id) })),
    });
  };

  const notAttended = (f: DerivedForm) => {
    update((s) => ({
      hiddenForms: s.hiddenForms.includes(f.id) ? s.hiddenForms : [...s.hiddenForms, f.id],
      restoredForms: s.restoredForms.filter((x) => x !== f.id),
    }));
    show({
      message: `Removed: ${f.title}. You won't see it again.`,
      duration: 5000,
      undo: () => update((s) => ({ hiddenForms: s.hiddenForms.filter((x) => x !== f.id) })),
    });
  };

  const restore = (f: DerivedForm) => {
    const byYou = state.hiddenForms.includes(f.id);
    if (byYou) update((s) => ({ hiddenForms: s.hiddenForms.filter((x) => x !== f.id) }));
    else update((s) => ({ restoredForms: [...s.restoredForms, f.id] }));
    show({
      message: `Restored: ${f.title}`,
      undo: () => {
        if (byYou) update((s) => ({ hiddenForms: [...s.hiddenForms, f.id] }));
        else update((s) => ({ restoredForms: s.restoredForms.filter((x) => x !== f.id) }));
      },
    });
  };

  const page = variant === "page";

  return (
    <div className={cn("flex flex-col", page ? "gap-6" : "gap-4")} data-testid="forms-list">
      <Section page={page} title="Required" count={required.filter((f) => !f.filled).length} hint="These count. Fill them before the due date.">
        {required.length === 0 ? (
          <p className="px-1 text-xs text-text-5">No required forms right now.</p>
        ) : (
          required.map((f) => (
            <FormCard key={f.id} f={f} onFill={() => fill(f)} />
          ))
        )}
      </Section>

      <Section page={page} title="Optional" count={optional.filter((f) => !f.filled).length} hint="No penalty if you skip these.">
        {optional.length === 0 ? (
          <p className="px-1 text-xs text-text-5">No optional forms right now.</p>
        ) : (
          optional.map((f) => (
            <FormCard
              key={f.id}
              f={f}
              onFill={() => fill(f)}
              onNotAttended={f.kind === "feedback" ? () => notAttended(f) : undefined}
            />
          ))
        )}
      </Section>

      {hidden.length > 0 && (
        <div className="flex flex-col gap-2">
          <button
            type="button"
            aria-expanded={showHidden}
            onClick={() => setShowHidden((v) => !v)}
            data-testid="forms-hidden-toggle"
            className="flex w-fit items-center gap-1.5 rounded-md px-1 py-1 text-xs text-text-5 hover:text-text-1"
          >
            <EyeOff size={14} strokeWidth={1.5} aria-hidden />
            {hidden.length} hidden: events you didn&apos;t attend ·{" "}
            <span className="font-medium text-accent underline-offset-2 hover:underline">{showHidden ? "Hide" : "Show"}</span>
          </button>
          {showHidden && (
            <ul className="flex flex-col gap-2" data-testid="forms-hidden-list">
              {hidden.map((f) => (
                <li
                  key={f.id}
                  data-testid={`form-hidden-${f.id}`}
                  className="flex items-center justify-between gap-3 rounded-md border-[0.8px] border-line-2 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <p className="truncate text-[13px] text-text-3">{f.title}</p>
                    <p className="mt-0.5 text-xs text-text-5">
                      {state.hiddenForms.includes(f.id) ? "You said you didn't attend" : "You weren't checked in at this event"}
                    </p>
                  </div>
                  <Button size="sm" variant="ghost" icon={RotateCcw} onClick={() => restore(f)}>
                    Restore
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

function Section({
  title,
  count,
  hint,
  page,
  children,
}: {
  title: string;
  count: number;
  hint: string;
  page?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section aria-label={`${title} forms`} className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2 px-1">
        <h3 className="text-[13px] font-medium text-text-2">
          {title} <span className="text-text-5">({count})</span>
        </h3>
        <p className="text-[11px] text-text-5">{hint}</p>
      </div>
      <div className={cn("grid grid-cols-1 gap-2", page && "md:grid-cols-2 md:gap-3")}>{children}</div>
    </section>
  );
}

function FormCard({
  f,
  onFill,
  onNotAttended,
}: {
  f: DerivedForm;
  onFill: () => void;
  onNotAttended?: () => void;
}) {
  let chip: React.ReactNode;
  if (f.filled) chip = <DueChip tone="done">Submitted</DueChip>;
  else if (!f.required) chip = <DueChip tone="optional">Optional · {f.closesLabel ?? "no deadline"}</DueChip>;
  else if (f.pastDue) chip = <DueChip tone="overdue">{dueLabel(f.dueDay, f.dueTime)}</DueChip>;
  else chip = <DueChip>{dueLabel(f.dueDay, f.dueTime)}</DueChip>;

  return (
    <ListCard
      testId={`form-card-${f.id}`}
      type={f.kind === "registration" ? "Form" : "Coach Form"}
      course={f.source}
      title={f.title}
      chips={
        <>
          {chip}
          {f.required && !f.filled && <span className="text-xs text-text-5">Required</span>}
        </>
      }
    >
      {f.blurb && <p className="text-xs text-text-5">{f.blurb}</p>}
      {!f.filled && (
        <div className="flex flex-wrap gap-2 pt-1">
          <Button size="sm" variant={f.required ? "primary" : "secondary"} icon={PenLine} onClick={onFill}>
            Fill form
          </Button>
          {onNotAttended && (
            <Button size="sm" variant="ghost" icon={UserX} onClick={onNotAttended}>
              I didn&apos;t attend
            </Button>
          )}
        </div>
      )}
    </ListCard>
  );
}
