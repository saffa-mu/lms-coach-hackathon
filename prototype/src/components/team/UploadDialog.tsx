"use client";

import { useCallback, useState } from "react";
import { FileText } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/controls";
import { cn } from "@/lib/cn";

/** Fake file picker: choose one of a few sample files (prototype has no real upload). */
export function UploadDialog({
  open,
  onClose,
  onConfirm,
  files,
  title,
  description,
  confirmLabel,
}: {
  open: boolean;
  onClose: () => void;
  onConfirm: (file: string) => void;
  files: string[];
  title: string;
  description: React.ReactNode;
  confirmLabel: string;
}) {
  const [picked, setPicked] = useState<string | null>(null);
  const close = useCallback(() => {
    setPicked(null);
    onClose();
  }, [onClose]);

  return (
    <Dialog
      open={open}
      onClose={close}
      title={title}
      description={description}
      footer={
        <>
          <Button variant="ghost" onClick={close}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={!picked}
            data-testid="upload-confirm"
            onClick={() => {
              if (!picked) return;
              onConfirm(picked);
              setPicked(null);
            }}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <fieldset>
        <legend className="mb-2 text-xs text-text-5">Choose a file from your computer (sample files in this prototype)</legend>
        <div className="flex flex-col gap-2">
          {files.map((f) => (
            <label
              key={f}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-md border-[0.8px] bg-card px-3 py-2.5 text-sm text-text-2",
                picked === f ? "border-accent bg-accent-08" : "border-line-3 hover:border-line-5",
              )}
            >
              <input
                type="radio"
                name="upload-file"
                value={f}
                checked={picked === f}
                onChange={() => setPicked(f)}
                className="accent-[var(--accent)]"
              />
              <FileText size={16} className="text-text-5" aria-hidden />
              <span className="truncate">{f}</span>
              <span className="ml-auto shrink-0 text-xs text-text-5">PDF</span>
            </label>
          ))}
        </div>
      </fieldset>
    </Dialog>
  );
}

/** Copy text without crashing where the Clipboard API is blocked. Returns true on success. */
export async function copyText(text: string): Promise<boolean> {
  try {
    if (!navigator.clipboard) return false;
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return false;
  }
}
