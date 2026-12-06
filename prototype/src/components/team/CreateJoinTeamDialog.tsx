"use client";

import { useCallback, useState } from "react";
import { CheckCircle2, Copy } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { Button } from "@/components/ui/controls";
import { useToast } from "@/components/ui/toast";
import { TEAMS, type Team } from "@/data/tasks";
import { cn } from "@/lib/cn";
import { copyText } from "./UploadDialog";

export const MAX_TEAM = 6;
const CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no 0/O/1/I to avoid misreads

function makeCode(): string {
  let c = "";
  for (let i = 0; i < 6; i++) c += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
  return c;
}

type Tab = "join" | "create";

/**
 * Teams in Coach (replaces the Google Sheet): join with a 6-character code or create a team.
 * `courseTeamId` is the team that exists for this assignment; other codes are explained, not silently rejected.
 */
export function CreateJoinTeamDialog({
  open,
  onClose,
  courseTeamId,
  section,
  onJoined,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  courseTeamId: string;
  section: string;
  onJoined: (team: Team) => void;
  onCreated: (t: { name: string; code: string }) => void;
}) {
  const [tab, setTab] = useState<Tab>("join");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [nameError, setNameError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ name: string; code: string } | null>(null);
  const { show } = useToast();

  const close = useCallback(() => {
    setTab("join");
    setCode("");
    setCodeError(null);
    setName("");
    setNameError(null);
    setCreated(null);
    onClose();
  }, [onClose]);

  const join = () => {
    if (code.length !== 6) {
      setCodeError(`Team codes are 6 letters or numbers. You've entered ${code.length}.`);
      return;
    }
    const team = TEAMS.find((t) => t.code === code);
    if (!team) {
      setCodeError(`No team uses the code ${code}. Check it with the teammate who shared it.`);
      return;
    }
    if (team.id !== courseTeamId) {
      setCodeError(`${code} is the code for ${team.name} in another course. Ask for this assignment's team code.`);
      return;
    }
    if (team.members.filter((m) => !m.startsWith("Aarav")).length >= MAX_TEAM) {
      setCodeError(`${team.name} is full (max ${MAX_TEAM} members).`);
      return;
    }
    onJoined(team);
    close();
  };

  const create = () => {
    const n = name.trim();
    if (n.length < 3) {
      setNameError("Give your team a name of at least 3 characters.");
      return;
    }
    const t = { name: n, code: makeCode() };
    setCreated(t);
    onCreated(t);
  };

  const copyCode = async (c: string) => {
    const ok = await copyText(c);
    show({ message: ok ? `Code ${c} copied` : `Couldn't copy here. Your code is ${c}.` });
  };

  const footer =
    tab === "join" ? (
      <>
        <Button variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button variant="primary" onClick={join} data-testid="join-submit">
          Join team
        </Button>
      </>
    ) : created ? (
      <Button variant="primary" onClick={close}>
        Back to assignment
      </Button>
    ) : (
      <>
        <Button variant="ghost" onClick={close}>
          Cancel
        </Button>
        <Button variant="primary" onClick={create} data-testid="create-submit">
          Create team
        </Button>
      </>
    );

  return (
    <Dialog
      open={open}
      onClose={close}
      title="Your team for this assignment"
      description={`Teams are made in Coach, so one upload counts for everyone. ${section} · max ${MAX_TEAM} members.`}
      footer={footer}
      className="max-w-[480px]"
    >
      <div role="tablist" aria-label="Join or create a team" className="mb-4 inline-flex rounded-[30px] border-[0.8px] border-line-2 bg-inset p-1">
        {(
          [
            ["join", "Join with code"],
            ["create", "Create team"],
          ] as const
        ).map(([v, label]) => (
          <button
            key={v}
            type="button"
            role="tab"
            id={`team-tab-${v}`}
            aria-selected={tab === v}
            aria-controls={`team-panel-${v}`}
            onClick={() => setTab(v)}
            className={cn(
              "rounded-[20px] px-4 py-1.5 text-xs leading-none transition-colors",
              tab === v ? "bg-accent font-medium text-black" : "text-text-3 hover:text-text-1",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "join" && (
        <form
          id="team-panel-join"
          role="tabpanel"
          aria-labelledby="team-tab-join"
          onSubmit={(e) => {
            e.preventDefault();
            join();
          }}
        >
          <label htmlFor="join-code" className="mb-1.5 block text-xs text-text-4">
            6-character team code
          </label>
          <input
            id="join-code"
            data-testid="join-code-input"
            value={code}
            maxLength={6}
            autoComplete="off"
            spellCheck={false}
            aria-invalid={!!codeError}
            aria-describedby="join-code-help"
            placeholder="e.g. NIM8Q4"
            onChange={(e) => {
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 6));
              setCodeError(null);
            }}
            className={cn(
              "h-10 w-full rounded-lg border-[0.8px] bg-card px-3 font-mono text-base uppercase tracking-[0.3em] text-text-1 placeholder:tracking-normal placeholder:text-text-6",
              codeError ? "border-danger" : "border-line-4",
            )}
          />
          <p id="join-code-help" className={cn("mt-1.5 text-xs", codeError ? "text-[#ff8a92]" : "text-text-5")} role={codeError ? "alert" : undefined}>
            {codeError ?? `${code.length}/6 · letters and numbers only. Ask a teammate for it.`}
          </p>
        </form>
      )}

      {tab === "create" && (
        <div id="team-panel-create" role="tabpanel" aria-labelledby="team-tab-create">
          {created ? (
            <div className="rounded-md bg-card p-4">
              <p className="flex items-center gap-2 text-sm text-text-2">
                <CheckCircle2 size={16} className="text-green" aria-hidden />
                {created.name} is ready
              </p>
              <p className="mt-2 text-xs text-text-5">Share this code so teammates can join ({section}, max {MAX_TEAM}):</p>
              <div className="mt-2 flex items-center gap-2">
                <span data-testid="created-code" className="rounded-md bg-inset px-3 py-2 font-mono text-lg tracking-[0.3em] text-accent">
                  {created.code}
                </span>
                <Button size="sm" icon={Copy} onClick={() => copyCode(created.code)}>
                  Copy code
                </Button>
              </div>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                create();
              }}
            >
              <label htmlFor="team-name" className="mb-1.5 block text-xs text-text-4">
                Team name
              </label>
              <input
                id="team-name"
                data-testid="team-name-input"
                value={name}
                maxLength={40}
                aria-invalid={!!nameError}
                aria-describedby="team-name-help"
                placeholder="e.g. Teardown Crew"
                onChange={(e) => {
                  setName(e.target.value);
                  setNameError(null);
                }}
                className={cn(
                  "h-10 w-full rounded-lg border-[0.8px] bg-card px-3 text-sm text-text-1 placeholder:text-text-6",
                  nameError ? "border-danger" : "border-line-4",
                )}
              />
              <p id="team-name-help" className={cn("mt-1.5 text-xs", nameError ? "text-[#ff8a92]" : "text-text-5")} role={nameError ? "alert" : undefined}>
                {nameError ?? `${section} · max ${MAX_TEAM} members · you'll get a 6-character code to share`}
              </p>
            </form>
          )}
        </div>
      )}
    </Dialog>
  );
}
