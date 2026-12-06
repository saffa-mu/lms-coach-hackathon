"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Bot, StickyNote, X } from "lucide-react";
import { AppStateProvider, useApp } from "@/lib/store";
import { ToastProvider, useToast } from "@/components/ui/toast";
import { TopBar } from "@/components/shell/TopBar";
import { LeftRail, NAV } from "@/components/shell/LeftRail";
import { QuickFind } from "@/components/shell/QuickFind";
import { BeforeModal } from "@/components/shell/BeforeModal";
import { cn } from "@/lib/cn";

export function AppShell({ children }: { children: React.ReactNode }) {
  return (
    <AppStateProvider>
      <ToastProvider>
        <ShellInner>{children}</ShellInner>
      </ToastProvider>
    </AppStateProvider>
  );
}

const isTyping = (el: EventTarget | null) =>
  el instanceof HTMLElement && (el.isContentEditable || ["INPUT", "TEXTAREA", "SELECT"].includes(el.tagName));

function ShellInner({ children }: { children: React.ReactNode }) {
  const { state, update } = useApp();
  const { show } = useToast();
  const pathname = usePathname();
  const [menu, setMenu] = useState(false);
  const [find, setFind] = useState(false);

  // Global keys: J toggles Judge notes, Ctrl/⌘+K opens quick find.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setFind(true);
        return;
      }
      if (isTyping(e.target) || e.ctrlKey || e.metaKey || e.altKey) return;
      if (document.querySelector('[role="dialog"][aria-modal="true"]')) return;
      if (e.key === "j" || e.key === "J") {
        update((s) => ({ judge: !s.judge, ...(s.judge ? { mode: "after" as const } : {}) }));
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [update]);

  // Marks the page as interactive (React hydrated). Tests wait for it before clicking.
  useEffect(() => {
    document.documentElement.dataset.hydrated = "1";
  }, []);

  // close the mobile drawer on navigation
  // eslint-disable-next-line react-hooks/set-state-in-effect -- sync UI to route change
  useEffect(() => setMenu(false), [pathname]);

  return (
    <div className={cn("min-h-screen bg-bg", state.mode === "before" && "before-mode")}>
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[90] focus:rounded focus:bg-accent focus:px-3 focus:py-2 focus:text-black">
        Skip to content
      </a>
      <TopBar onMenu={() => setMenu(true)} onSearch={() => setFind(true)} />
      <LeftRail />
      <main id="main" className="relative px-3 pb-24 md:pl-[76px] md:pr-4">
        {children}
      </main>

      {/* Floating: yellow sticky note (top-right of content) and ONE Ally bot (bottom-right) */}
      <button
        type="button"
        aria-label="Sticky notes"
        onClick={() => show({ message: "Sticky notes aren't part of this prototype." })}
        className={cn(
          "fixed right-5 top-[96px] z-30 hidden rotate-6 rounded-sm bg-yellow p-1.5 text-black shadow-lg",
          pathname === "/" && "md:block",
        )}
      >
        <StickyNote size={22} strokeWidth={1.75} />
      </button>
      <button
        type="button"
        aria-label="Ask Ally, the Coach assistant"
        onClick={() => show({ message: "Ally, the Coach assistant, isn't part of this prototype." })}
        className="fixed bottom-5 right-5 z-30 flex h-12 w-12 items-center justify-center rounded-full border-[0.8px] border-line-4 bg-panel text-text-1 shadow-[0_6px_20px_rgba(0,0,0,0.6)] hover:border-accent"
      >
        <Bot size={22} strokeWidth={1.5} />
      </button>

      {/* Mobile / hamburger drawer */}
      {menu && (
        <div className="fixed inset-0 z-[60] bg-black/70" onClick={() => setMenu(false)}>
          <nav
            aria-label="Menu"
            onClick={(e) => e.stopPropagation()}
            className="h-full w-[260px] border-r-[0.8px] border-line-2 bg-bg p-4"
          >
            <div className="mb-6 flex items-center justify-between">
              <span className="text-lg font-bold">Coach</span>
              <button type="button" aria-label="Close menu" onClick={() => setMenu(false)} className="rounded p-1 text-text-4">
                <X size={18} />
              </button>
            </div>
            <ul className="space-y-1">
              {NAV.filter((n) => n.href).map((n) => (
                <li key={n.label}>
                  <Link href={n.href!} className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-2 hover:bg-chip">
                    <n.icon size={18} strokeWidth={1.5} /> {n.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/forms" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-text-2 hover:bg-chip">
                  <StickyNote size={18} strokeWidth={1.5} /> Forms
                </Link>
              </li>
              <li>
                <Link href="/pitch" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-accent hover:bg-chip">
                  About Coach Today
                </Link>
              </li>
            </ul>
          </nav>
        </div>
      )}

      <QuickFind open={find} onClose={() => setFind(false)} />
      <BeforeModal key={pathname} />
    </div>
  );
}
