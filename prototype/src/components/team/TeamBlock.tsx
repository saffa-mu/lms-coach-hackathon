"use client";

import { useCallback, useRef, useState } from "react";
import { Check, Copy, Eye, LogOut, Replace, Undo2, Upload, UserPlus, Users } from "lucide-react";
import { useApp } from "@/lib/store";
import { deriveTask } from "@/lib/rank";
import { teamById, type Submission, type Task } from "@/data/tasks";
import { STUDENT } from "@/data/clock";
import { Avatar, DueChip } from "@/components/ui/chips";
import { Button } from "@/components/ui/controls";
import { Dialog } from "@/components/ui/dialog";
import { useToast } from "@/components/ui/toast";
import { JudgePin } from "@/components/shell/JudgePin";
import { cn } from "@/lib/cn";
import { ClaimDialog } from "./ClaimDialog";
import { CreateJoinTeamDialog, MAX_TEAM } from "./CreateJoinTeamDialog";
import { UploadDialog, copyText } from "./UploadDialog";

const ME = STUDENT.fullName;
const first = (n: string) => n.split(" ")[0];
const isMe = (n: string) => n === ME;
/** "Ishaan, Meera and Kabir" */
const listNames = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/** Team submission block for group assignments (S4). */
export function TeamBlock({ task }: { task: Task }) {
  if (task.id === "dm-group-1") return <DmTeamBlock task={task} />;
  if (task.id === "cep-teardown") return <CepTeamBlock task={task} />;
  const team = teamById(task.teamId);
  if (!team) return null;
  return (
    <section data-testid="team-block" className="rounded-lg bg-card p-4">
      <TeamHeader name={team.name} size={team.members.length} section={team.section} />
      <Members members={team.members} />
    </section>
  );
}

/* ---------------- shared bits ---------------- */

function TeamHeader({ name, size, section, code }: { name: string; size: number; section: string; code?: string }) {
  const { show } = useToast();
  return (
    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
      <Users size={16} className="text-text-5" aria-hidden />
      <span className="font-medium text-text-1">{name}</span>
      <span className="text-xs text-text-5">
        · Team of {size} · {section}
        {code && <> · Join code </>}
      </span>
      {code && (
        <button
          type="button"
          onClick={async () => {
            const ok = await copyText(code);
            show({ message: ok ? `Code ${code} copied` : `Couldn't copy here. The code is ${code}.` });
          }}
          aria-label={`Copy join code ${code}`}
          className="inline-flex items-center gap-1 rounded-md bg-inset px-2 py-1 font-mono text-xs tracking-[0.15em] text-accent hover:bg-accent-10"
        >
          {code}
          <Copy size={12} aria-hidden />
        </button>
      )}
    </div>
  );
}

function Members({ members, submitter }: { members: string[]; submitter?: string }) {
  return (
    <ul aria-label="Team members" className="mt-3 flex flex-wrap gap-2">
      {members.map((m) => (
        <li
          key={m}
          className={cn(
            "flex items-center gap-2 rounded-full border-[0.8px] py-1 pl-1 pr-3 text-xs text-text-3",
            m === submitter ? "border-[rgba(12,217,119,0.45)]" : "border-line-2",
          )}
        >
          <Avatar name={m} size={24} />
          <span>
            {m}
            {isMe(m) && <span className="text-text-5"> (you)</span>}
          </span>
          {m === submitter && <Check size={13} className="text-green" aria-label="submitted" />}
        </li>
      ))}
    </ul>
  );
}

function Reason({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="text-xs leading-[1.4] text-text-5">
      {children}
    </p>
  );
}

/* ---------------- Digital Marketing: Group Assignment 1 ---------------- */

type ModeChoice = "coach" | "sheet";

function ModeSwitch({ value, onChange }: { value: ModeChoice; onChange: (v: ModeChoice) => void }) {
  const opts: { v: ModeChoice; label: string; testid: string; help: string }[] = [
    { v: "coach", label: "Teams in Coach", testid: "mode-coach", help: "Team made in Coach: one upload counts for every member automatically." },
    { v: "sheet", label: "Google Sheet (fallback)", testid: "mode-sheet", help: "Team kept in a Sheet: Coach can't see it, so you link a teammate's upload yourself." },
  ];
  return (
    <div className="mb-4">
      <p id="mode-label" className="mb-1.5 text-xs text-text-5">
        How this course forms teams
      </p>
      <div role="radiogroup" aria-labelledby="mode-label" className="inline-flex flex-wrap rounded-[30px] border-[0.8px] border-line-2 bg-inset p-1">
        {opts.map((o) => (
          <button
            key={o.v}
            type="button"
            role="radio"
            aria-checked={value === o.v}
            data-testid={o.testid}
            onClick={() => onChange(o.v)}
            className={cn(
              "rounded-[20px] px-4 py-1.5 text-xs leading-none transition-colors",
              value === o.v ? "bg-accent font-medium text-black" : "text-text-3 hover:text-text-1",
            )}
          >
            {o.label}
          </button>
        ))}
      </div>
      <ul className="mt-2 space-y-0.5 text-xs leading-[1.4]">
        {opts.map((o) => (
          <li key={o.v} className={value === o.v ? "text-text-3" : "text-text-5"}>
            <span className="font-medium">{o.label}:</span> {o.help}
          </li>
        ))}
      </ul>
    </div>
  );
}

const DM_FILES = ["team-nimbus-deck.pdf", "team-nimbus-deck-v2.pdf"];
const DM_REPLACEMENT: Submission = { by: ME, at: "8 Dec, 8:41 AM", file: "team-nimbus-deck-v2.pdf" };

function DmTeamBlock({ task }: { task: Task }) {
  const { state, update } = useApp();
  const { show } = useToast();
  const team = teamById(task.teamId)!;
  const d = deriveTask(task, state);
  const uploadRef = useRef<HTMLButtonElement>(null);

  const [replaceOpen, setReplaceOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const closeReplace = useCallback(() => setReplaceOpen(false), [setReplaceOpen]);
  const closeClaim = useCallback(() => setClaimOpen(false), [setClaimOpen]);
  const closeUpload = useCallback(() => setUploadOpen(false), [setUploadOpen]);

  const teammates = team.members.filter((m) => !isMe(m));
  const original = task.submission!;
  const others = team.members.length - 1;

  const setMode = (v: ModeChoice) => {
    if (v === "coach") update({ dmMode: "coach-team" });
    else if (state.dmMode === "coach-team") update({ dmMode: "sheet-unclaimed" });
  };

  const view: "unclaimed" | "claimed" | "submitted" =
    state.dmReplacedByYou ? "submitted" : state.dmMode === "sheet-unclaimed" ? "unclaimed" : state.dmMode === "sheet-claimed" ? "claimed" : "submitted";

  const sub = d.submission;
  const byYou = !!sub && isMe(sub.by);

  const uploadYourself = (file: string) => {
    const prev = state.dmReplacedByYou;
    update({ dmReplacedByYou: { ...DM_REPLACEMENT, file } });
    setUploadOpen(false);
    show({ message: `Uploaded ${file} for ${team.name}`, undo: () => update({ dmReplacedByYou: prev }) });
  };

  return (
    <section data-testid="team-block" aria-label="Team submission" className="relative rounded-lg bg-card p-4">
      <JudgePin id="team-card" />
      <ModeSwitch value={state.dmMode === "coach-team" ? "coach" : "sheet"} onChange={setMode} />

      <TeamHeader name={team.name} size={team.members.length} section={team.section} />
      <Members members={team.members} submitter={view === "unclaimed" ? undefined : sub?.by} />

      <div className="mt-4 flex flex-col gap-2 border-t-[0.8px] border-line-2 pt-4">
        {view === "submitted" && sub && (
          <>
            <DueChip tone="done">
              <span data-testid="team-status" className="min-w-0 break-words leading-[1.3]">
                Submitted by {byYou ? "you" : sub.by} · {sub.at} · {sub.file}
              </span>
            </DueChip>
            <p className="text-sm text-green">Counts for everyone in {team.name}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button ref={uploadRef} variant="primary" icon={Upload} disabled aria-describedby="dm-upload-reason" data-testid="upload-button">
                Upload submission
              </Button>
              <Button icon={Replace} onClick={() => setReplaceOpen(true)} data-testid="replace-button">
                Replace team submission
              </Button>
            </div>
            <Reason id="dm-upload-reason">
              {byYou
                ? "You already submitted for your team. One submission counts for everyone."
                : `${first(sub.by)} already submitted for your team. One submission counts for everyone.`}
            </Reason>
          </>
        )}

        {view === "unclaimed" && (
          <>
            <DueChip tone="neutral">
              <span data-testid="team-status" className="min-w-0 break-words leading-[1.3]">Not submitted by you · due tonight</span>
            </DueChip>
            <p className="text-xs leading-[1.4] text-text-5">
              This course keeps teams in a Google Sheet, so Coach doesn&apos;t know {listNames(teammates.map(first))} are your teammates. If one of
              them uploaded, link it so this doesn&apos;t show as overdue.
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button variant="primary" icon={UserPlus} onClick={() => setClaimOpen(true)} data-testid="claim-button">
                My teammate already submitted
              </Button>
              <Button ref={uploadRef} icon={Upload} onClick={() => setUploadOpen(true)} data-testid="upload-button">
                Upload submission
              </Button>
            </div>
          </>
        )}

        {view === "claimed" && sub && (
          <>
            <DueChip tone="done">
              <span data-testid="team-status" className="min-w-0 break-words leading-[1.3]">Submitted by {first(sub.by)} · counts for you</span>
            </DueChip>
            <p className="flex items-center gap-1.5 text-sm text-green">
              <Eye size={14} aria-hidden /> Linked via team claim · visible to faculty
            </p>
            <p className="text-xs text-text-5">
              {sub.by} · {sub.at} · {sub.file}
            </p>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button
                icon={Undo2}
                onClick={() => {
                  update({ dmMode: "sheet-unclaimed" });
                  show({ message: "Claim removed. This is back to not submitted.", undo: () => update({ dmMode: "sheet-claimed" }) });
                }}
                data-testid="undo-claim"
              >
                Undo claim
              </Button>
            </div>
          </>
        )}
      </div>

      <Dialog
        open={replaceOpen}
        onClose={closeReplace}
        title="Replace your team's submission?"
        description={
          sub && (
            <>
              This replaces {byYou ? "your" : `${first(sub.by)}'s`} file <span className="text-text-2">{sub.file}</span> with{" "}
              <span className="text-text-2">team-nimbus-deck-v2.pdf</span> for all {team.members.length} members of {team.name}. Your faculty will
              grade the new file, and {others} teammates will see you replaced it.
            </>
          )
        }
        footer={
          <>
            <Button variant="ghost" onClick={closeReplace}>
              Keep {sub && !byYou ? `${first(sub.by)}'s` : "current"} file
            </Button>
            <Button
              variant="primary"
              data-testid="replace-confirm"
              onClick={() => {
                const prev = state.dmReplacedByYou;
                update({ dmReplacedByYou: DM_REPLACEMENT });
                setReplaceOpen(false);
                show({ message: `Replaced the submission for ${team.name}`, undo: () => update({ dmReplacedByYou: prev }) });
              }}
            >
              Replace for {team.name}
            </Button>
          </>
        }
      />

      <ClaimDialog
        open={claimOpen}
        onClose={closeClaim}
        teammates={teammates}
        taskTitle={task.title}
        findSubmission={(m) => (m === original.by ? original : undefined)}
        onClaimed={() => {
          update({ dmMode: "sheet-claimed" });
          show({ message: `Linked ${first(original.by)}'s submission to you`, undo: () => update({ dmMode: "sheet-unclaimed" }) });
        }}
        onUploadYourself={() => window.setTimeout(() => uploadRef.current?.focus(), 50)}
      />

      <UploadDialog
        open={uploadOpen}
        onClose={closeUpload}
        onConfirm={uploadYourself}
        files={DM_FILES}
        title={`Upload for ${team.name}`}
        description="One PDF deck, max 20 slides. It will count for everyone in your team."
        confirmLabel={`Submit for ${team.name}`}
      />
    </section>
  );
}

/* ---------------- CEP: Product Teardown (team made in Coach) ---------------- */

const CEP_FILES = ["teardown-notion-onboarding.pdf", "teardown-duolingo-onboarding.pdf"];

function CepTeamBlock({ task }: { task: Task }) {
  const { state, update } = useApp();
  const { show } = useToast();
  const courseTeam = teamById(task.teamId)!;
  // Saved in the store so a team you create survives a reload, like a real team would.
  const created = state.cepCreatedTeam;
  const setCreated = (t: { name: string; code: string } | null) => update({ cepCreatedTeam: t });

  const [joinOpen, setJoinOpen] = useState(false);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [replaceOpen, setReplaceOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const closeJoin = useCallback(() => setJoinOpen(false), [setJoinOpen]);
  const closeUpload = useCallback(() => setUploadOpen(false), [setUploadOpen]);
  const closeReplace = useCallback(() => setReplaceOpen(false), [setReplaceOpen]);
  const closeLeave = useCallback(() => setLeaveOpen(false), [setLeaveOpen]);

  const team = state.cepInTeam
    ? { name: courseTeam.name, code: courseTeam.code, section: courseTeam.section, members: courseTeam.members }
    : created
      ? { name: created.name, code: created.code, section: courseTeam.section, members: [ME] }
      : null;

  const sub = team ? state.cepSubmission : null;
  const others = team ? team.members.filter((m) => !isMe(m)).map(first) : [];

  const submit = (file: string, replacing: boolean) => {
    if (!team) return;
    const prev = state.cepSubmission;
    update({ cepSubmission: { by: ME, at: "8 Dec, 8:42 AM", file } });
    setUploadOpen(false);
    setReplaceOpen(false);
    show({
      message: replacing ? `Replaced the submission for ${team.name}` : `Submitted ${file} for ${team.name}`,
      undo: () => update({ cepSubmission: prev }),
    });
  };

  const leave = () => {
    if (!team) return;
    const prev = { cepInTeam: state.cepInTeam, cepSubmission: state.cepSubmission };
    const prevCreated = created;
    // Leaving means the team's upload no longer counts for you.
    if (state.cepInTeam) update({ cepInTeam: false, cepSubmission: null });
    else {
      setCreated(null);
      update({ cepSubmission: null });
    }
    setLeaveOpen(false);
    show({
      message: `You left ${team.name}`,
      undo: () => {
        update(prev);
        setCreated(prevCreated);
      },
    });
  };

  return (
    <section data-testid="team-block" aria-label="Team submission" className="relative rounded-lg bg-card p-4">
      <JudgePin id="team-card" />
      <p className="mb-3 text-xs text-text-5">Team made in Coach · any member can upload, and it counts for everyone</p>

      {!team ? (
        <div className="flex flex-col gap-2">
          <DueChip tone="neutral">
            <span data-testid="team-status" className="min-w-0 break-words leading-[1.3]">Not in a team yet · join one to submit</span>
          </DueChip>
          <p className="text-xs leading-[1.4] text-text-5">
            Ask a teammate for your team&apos;s 6-character code, or create a team and share yours ({courseTeam.section}, max {MAX_TEAM} members).
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            <Button variant="primary" icon={UserPlus} onClick={() => setJoinOpen(true)} data-testid="create-join-button">
              Create team / Join with code
            </Button>
            <Button icon={Upload} disabled aria-describedby="cep-upload-reason" data-testid="upload-button">
              Upload team submission
            </Button>
          </div>
          <Reason id="cep-upload-reason">Join or create a team first. Then any member can upload for everyone.</Reason>
        </div>
      ) : (
        <>
          <TeamHeader name={team.name} size={team.members.length} section={team.section} code={team.code} />
          <Members members={team.members} submitter={sub?.by} />

          <div className="mt-4 flex flex-col gap-2 border-t-[0.8px] border-line-2 pt-4">
            {sub ? (
              <>
                <DueChip tone="done">
                  <span data-testid="team-status" className="min-w-0 break-words leading-[1.3]">
                    Submitted by {isMe(sub.by) ? "you" : first(sub.by)} ·{" "}
                    {others.length ? `counts for ${listNames(others)}` : "counts for anyone who joins your team"}
                  </span>
                </DueChip>
                <p className="text-xs text-text-5">
                  {sub.file} · {sub.at}
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="primary" icon={Upload} disabled aria-describedby="cep-upload-reason" data-testid="upload-button">
                    Upload team submission
                  </Button>
                  <Button icon={Replace} onClick={() => setReplaceOpen(true)} data-testid="replace-button">
                    Replace team submission
                  </Button>
                </div>
                <Reason id="cep-upload-reason">Your team already submitted. One submission counts for everyone.</Reason>
              </>
            ) : (
              <>
                <DueChip tone="neutral">
                  <span data-testid="team-status" className="min-w-0 break-words leading-[1.3]">Not submitted yet · any member can upload</span>
                </DueChip>
                <div className="mt-2 flex flex-wrap gap-2">
                  <Button variant="primary" icon={Upload} onClick={() => setUploadOpen(true)} data-testid="upload-button">
                    Upload team submission
                  </Button>
                </div>
              </>
            )}
            <div className="mt-3">
              <Button variant="danger" size="sm" icon={LogOut} onClick={() => setLeaveOpen(true)} data-testid="leave-team-button">
                Leave team
              </Button>
            </div>
          </div>
        </>
      )}

      <CreateJoinTeamDialog
        open={joinOpen}
        onClose={closeJoin}
        courseTeamId={courseTeam.id}
        section={courseTeam.section}
        onJoined={(t) => {
          update({ cepInTeam: true });
          setCreated(null);
          show({ message: `You joined ${t.name}`, undo: () => update({ cepInTeam: false }) });
        }}
        onCreated={(t) => {
          setCreated(t);
          show({ message: `Created ${t.name}. Share code ${t.code}.`, undo: () => setCreated(null) });
        }}
      />

      {team && (
        <>
          <UploadDialog
            open={uploadOpen}
            onClose={closeUpload}
            onConfirm={(f) => submit(f, false)}
            files={CEP_FILES}
            title={`Upload for ${team.name}`}
            description={`It counts for all ${team.members.length} members${others.length ? ` (${listNames(others)} and you)` : ""}.`}
            confirmLabel={`Submit for ${team.name}`}
          />
          <UploadDialog
            open={replaceOpen}
            onClose={closeReplace}
            onConfirm={(f) => submit(f, true)}
            files={CEP_FILES}
            title="Replace your team's submission?"
            description={
              sub && (
                <>
                  This replaces <span className="text-text-2">{sub.file}</span> for all {team.members.length} members of {team.name}. Pick the new
                  file.
                </>
              )
            }
            confirmLabel={`Replace for ${team.name}`}
          />
          <Dialog
            open={leaveOpen}
            onClose={closeLeave}
            title={`Leave ${team.name}?`}
            description={
              <>
                {sub ? "Your team keeps its submission, but it will no longer count for you. " : ""}
                You&apos;ll need a team to submit this assignment. You can rejoin with code{" "}
                <span className="font-mono text-text-2">{team.code}</span>.
              </>
            }
            footer={
              <>
                <Button variant="ghost" onClick={closeLeave}>
                  Stay in team
                </Button>
                <Button variant="danger" onClick={leave} data-testid="leave-confirm">
                  Leave {team.name}
                </Button>
              </>
            }
          />
        </>
      )}
    </section>
  );
}
