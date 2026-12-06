"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { Submission } from "@/data/tasks";

/**
 * Global prototype state. Persisted to localStorage so choices ("Remind me tomorrow",
 * "I didn't attend", team claims) survive reloads, like a real preference would.
 */
export type DmTeamMode =
  | "coach-team" // team formed in Coach: Riya's upload counts automatically
  | "sheet-unclaimed" // course still uses a Google Sheet: Coach doesn't know the team yet
  | "sheet-claimed"; // student claimed Riya's submission via the fallback

export type AppState = {
  mode: "after" | "before"; // Coach Today vs Current Coach
  judge: boolean;
  hiddenForms: string[]; // "I didn't attend"
  restoredForms: string[]; // un-hidden forms for events you didn't attend
  filledForms: string[];
  bannerSnoozed: boolean; // "Remind me tomorrow"
  dmMode: DmTeamMode;
  dmReplacedByYou: Submission | null;
  cepSubmission: Submission | null;
  cepInTeam: boolean;
  cepCreatedTeam: { name: string; code: string } | null; // a team you made in Coach for CEP
  doneTasks: string[]; // individual uploads done in the prototype
  readSections: string[];
  digest: boolean;
  formsCoachSeen: boolean;
};

export const DEFAULT_STATE: AppState = {
  mode: "after",
  judge: false,
  hiddenForms: [],
  restoredForms: [],
  filledForms: [],
  bannerSnoozed: false,
  dmMode: "coach-team",
  dmReplacedByYou: null,
  cepSubmission: null,
  cepInTeam: true,
  cepCreatedTeam: null,
  doneTasks: [],
  readSections: [],
  digest: false,
  formsCoachSeen: false,
};

const KEY = "coach-today:v1";

type Ctx = {
  state: AppState;
  /** true once localStorage has been read (avoid flashing defaults) */
  ready: boolean;
  update: (patch: Partial<AppState> | ((s: AppState) => Partial<AppState>)) => void;
  reset: () => void;
};

const AppCtx = createContext<Ctx | null>(null);

export function AppStateProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(DEFAULT_STATE);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(KEY);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- hydrate from storage once on mount
      if (raw) setState({ ...DEFAULT_STATE, ...JSON.parse(raw) });
    } catch {
      /* ignore corrupt storage */
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      /* storage full or blocked: prototype keeps working in memory */
    }
  }, [state, ready]);

  const update = useCallback<Ctx["update"]>((patch) => {
    setState((s) => ({ ...s, ...(typeof patch === "function" ? patch(s) : patch) }));
  }, []);

  const reset = useCallback(() => {
    setState({ ...DEFAULT_STATE });
    try {
      window.sessionStorage.clear();
    } catch {
      /* noop */
    }
  }, []);

  const value = useMemo(() => ({ state, ready, update, reset }), [state, ready, update, reset]);
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>;
}

export function useApp(): Ctx {
  const ctx = useContext(AppCtx);
  if (!ctx) throw new Error("useApp must be used inside AppStateProvider");
  return ctx;
}

/** Convenience: true when showing the "Current Coach" replay. */
export function useBefore() {
  return useApp().state.mode === "before";
}

export const toggleIn = (list: string[], id: string) =>
  list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
