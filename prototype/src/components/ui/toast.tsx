"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";

type ToastInput = { message: string; undo?: () => void; undoLabel?: string; duration?: number };
type ToastItem = ToastInput & { id: number };

const ToastCtx = createContext<{ show: (t: ToastInput) => void } | null>(null);

/** Every action that removes or changes something shows a toast with Undo (5 s). */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const idRef = useRef(0);

  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);

  const show = useCallback((t: ToastInput) => {
    const id = ++idRef.current;
    setItems((xs) => [...xs.slice(-2), { ...t, id }]);
  }, []);

  return (
    <ToastCtx.Provider value={{ show }}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-6 z-[80] flex flex-col items-center gap-2 px-4"
      >
        {items.map((t) => (
          <ToastRow key={t.id} item={t} onDone={() => dismiss(t.id)} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}

function ToastRow({ item, onDone }: { item: ToastItem; onDone: () => void }) {
  useEffect(() => {
    const h = window.setTimeout(onDone, item.duration ?? 5000);
    return () => window.clearTimeout(h);
  }, [item.duration, onDone]);

  return (
    <div
      data-testid="toast"
      className="animate-toast-in pointer-events-auto flex max-w-[520px] items-center gap-3 rounded-lg border-[0.8px] border-line-3 bg-panel px-4 py-3 text-sm text-text-2 shadow-[0_8px_24px_rgba(0,0,0,0.5)]"
    >
      <CheckCircle2 size={16} className="shrink-0 text-green" aria-hidden />
      <span>{item.message}</span>
      {item.undo && (
        <button
          type="button"
          onClick={() => {
            item.undo?.();
            onDone();
          }}
          className="ml-1 rounded-md px-2 py-1 text-sm font-semibold text-accent hover:bg-accent-10"
        >
          {item.undoLabel ?? "Undo"}
        </button>
      )}
      <button type="button" aria-label="Dismiss" onClick={onDone} className="rounded p-1 text-text-5 hover:text-text-1">
        <X size={14} />
      </button>
    </div>
  );
}

export function useToast() {
  const ctx = useContext(ToastCtx);
  if (!ctx) throw new Error("useToast must be used inside ToastProvider");
  return ctx;
}
