"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Copy, Loader2, Upload } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Avatar } from "@/components/ui/chips";
import { Button } from "@/components/ui/controls";
import { useToast } from "@/components/ui/toast";
import type { Submission } from "@/data/tasks";
import { copyText } from "./UploadDialog";

type Phase = { kind: "pick" } | { kind: "checking"; who: string } | { kind: "found"; who: string } | { kind: "missing"; who: string };

const first = (n: string) => n.split(" ")[0];

/**
 * Fallback for courses that still track teams in a Google Sheet:
 * "My teammate already submitted" → pick a teammate → Coach checks for a real upload.
 * Error prevention (Nielsen #5): nothing is linked unless a submission is found.
 */
export function ClaimDialog({
  open,
  onClose,
  teammates,
  taskTitle,
  findSubmission,
  onClaimed,
  onUploadYourself,
}: {
  open: boolean;
  onClose: () => void;
  teammates: string[];
  taskTitle: string;
  findSubmission: (member: string) => Submission | undefined;
  onClaimed: (s: Submission) => void;
  onUploadYourself: () => void;
}) {
  const [phase, setPhase] = useState<Phase>({ kind: "pick" });
  const timer = useRef<number | null>(null);
  const { show } = useToast();

  useEffect(() => () => {
    if (timer.current) window.clearTimeout(timer.current);
  }, []);

  const close = useCallback(() => {
    if (timer.current) window.clearTimeout(timer.current);
    setPhase({ kind: "pick" });
    onClose();
  }, [onClose]);

  const check = (who: string) => {
    setPhase({ kind: "checking", who });
    timer.current = window.setTimeout(() => {
      const sub = findSubmission(who);
      if (sub) {
        setPhase({ kind: "found", who });
        onClaimed(sub);
      } else {
        setPhase({ kind: "missing", who });
      }
    }, 1000);
  };

  const found = phase.kind === "found" ? findSubmission(phase.who) : undefined;

  let footer: React.ReactNode;
  if (phase.kind === "pick") {
    footer = (
      <Button variant="ghost" onClick={close}>
        Cancel
      </Button>
    );
  } else if (phase.kind === "found") {
    footer = (
      <Button variant="primary" onClick={close}>
        Back to assignment
      </Button>
    );
  } else if (phase.kind === "missing") {
    const name = first(phase.who);
    footer = (
      <>
        <Button variant="ghost" onClick={() => setPhase({ kind: "pick" })}>
          Pick another teammate
        </Button>
        <Button
          icon={Copy}
          onClick={async () => {
            const msg = `Hi ${name}, Coach doesn't show an upload from you for ${taskTitle} (due tonight, 11:59 PM). Could you upload our team deck there? Thanks!`;
            const ok = await copyText(msg);
            show({ message: ok ? `Message copied. Paste it to ${name}.` : "Couldn't copy here. Ask your teammate directly." });
          }}
        >
          Ask {name} to upload
        </Button>
        <Button
          variant="primary"
          icon={Upload}
          onClick={() => {
            close();
            onUploadYourself();
          }}
        >
          Upload it yourself
        </Button>
      </>
    );
  }

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Which teammate submitted?"
      description="Coach will look for their upload. You'll only be marked as covered if it finds one."
      footer={footer}
      className="max-w-[500px]"
    >
      {phase.kind === "pick" && (
        <ul className="flex flex-col gap-2">
          {teammates.map((m) => (
            <li key={m}>
              <button
                type="button"
                data-testid={`claim-pick-${first(m).toLowerCase()}`}
                onClick={() => check(m)}
                className="flex w-full items-center gap-3 rounded-md border-[0.8px] border-line-3 bg-card px-3 py-2.5 text-left text-sm text-text-2 hover:border-line-5"
              >
                <Avatar name={m} size={28} />
                <span>{m}</span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {phase.kind === "checking" && (
        <p data-testid="claim-checking" role="status" className="flex items-center gap-2 rounded-md bg-card px-3 py-4 text-sm text-text-3">
          <Loader2 size={16} className="animate-spin text-accent" aria-hidden />
          Checking {first(phase.who)}&apos;s submission…
        </p>
      )}

      {phase.kind === "found" && found && (
        <div data-testid="claim-success" role="status" className="flex gap-2 rounded-md bg-[rgba(0,193,160,0.12)] px-3 py-3 text-sm leading-[1.45] text-text-2">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-green" aria-hidden />
          <span>
            Found {first(phase.who)}&apos;s upload ({found.at}). You&apos;re covered: this won&apos;t show as overdue.
            <span className="mt-1 block text-xs text-text-5">Your faculty will see &ldquo;Linked via team claim&rdquo; next to your name.</span>
          </span>
        </div>
      )}

      {phase.kind === "missing" && (
        <div data-testid="claim-error" role="alert" className="flex gap-2 rounded-md bg-overdue px-3 py-3 text-sm leading-[1.45] text-text-2">
          <AlertCircle size={18} className="mt-0.5 shrink-0 text-[#ff8a92]" aria-hidden />
          <span>
            We couldn&apos;t find a submission from {first(phase.who)} for {taskTitle}.
            <span className="mt-1 block text-xs text-text-4">Nothing was linked. Ask them to upload, or upload it yourself.</span>
          </span>
        </div>
      )}
    </Dialog>
  );
}
