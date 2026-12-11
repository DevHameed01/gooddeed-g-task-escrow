import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Check, Coins, Loader2, RotateCcw, Send } from "lucide-react";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { IdentityBar } from "../components/IdentityBar";
import { Notice } from "../components/ui/notice";
import { Textarea } from "../components/ui/textarea";
import { errorMessage } from "../lib/format";
import { useCollection } from "../lib/useDb";
import { useIdentity } from "../lib/useIdentity";
import { STATUS_LABEL, isOpen, statusTone, type TaskRecord, type TaskValue } from "../lib/tasks";

function longDate(value?: string): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
}

/** One task: the brief, who is doing it, and the single action that fits whoever is looking. */
export default function TaskDetail() {
  const { key = "" } = useParams();
  const identity = useIdentity();
  const tasks = useCollection<TaskValue>("tasks", { enabled: identity.signedIn, orderBy: "createdAt", dir: "desc" });
  const [work, setWork] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  const record: TaskRecord | undefined = tasks.records.find((r) => r.key === key);

  async function act(run: (record: TaskRecord) => Promise<void>, message: string) {
    if (!record) return;
    setError(null);
    setDone(null);
    setBusy(true);
    try {
      await run(record);
      setDone(message);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function ensureIdentity() {
    if (!identity.signedIn || !identity.hasPick) await identity.pickDemoProfile();
    return identity.name || "Newcomer";
  }

  const accept = () => act(async (r) => {
    const name = await ensureIdentity();
    await tasks.put(r.key, { ...r.value, worker: name, workerName: name, status: "submitted", acceptedAt: new Date().toISOString() });
  }, "Task accepted. Describe what you did below and send it in.");

  const submit = () => act(async (r) => {
    if (work.trim().length < 10) throw new Error("Write a sentence about what you finished first.");
    await tasks.put(r.key, { ...r.value, status: "submitted", submission: work.trim().slice(0, 800), submittedAt: new Date().toISOString() });
  }, "Work sent to the poster. Your reward is held until they approve.");

  const approve = () => act(async (r) => {
    await tasks.put(r.key, { ...r.value, status: "paid", paidAt: new Date().toISOString() });
  }, "Approved. The reward is marked paid to the worker.");

  const requestChanges = () => act(async (r) => {
    await tasks.put(r.key, { ...r.value, status: "changes", changedAt: new Date().toISOString() });
  }, "Changes requested. The worker can send the work again.");

  if (tasks.loading) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <div className="h-64 animate-pulse rounded-xl border border-border bg-card" />
      </div>
    );
  }

  if (tasks.error) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6">
        <Notice tone="danger" title="This task could not load">
          {tasks.error}
        </Notice>
      </div>
    );
  }

  if (!record) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-3xl">Task not found</h1>
        <p className="mx-auto mt-3 max-w-sm text-sm text-muted-foreground">
          This task may have been removed, or the link is old. The board has everything else still waiting.
        </p>
        <Link to="/" className="mt-6 inline-flex h-11 items-center rounded-md bg-primary px-5 text-sm font-medium text-primary-foreground">
          Back to the board
        </Link>
      </div>
    );
  }

  const task = record.value;
  const me = identity.name;
  const mine = Boolean(me) && task.poster === me;
  const myWork = Boolean(me) && task.worker === me;
  const open = isOpen(task);
  const role = mine ? "poster" : myWork ? "worker" : "visitor";

  return (
    <div className="mx-auto w-full max-w-3xl px-3 pb-16 pt-8 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Back to the board
      </Link>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Badge className="border border-border bg-muted/70 text-muted-foreground">{task.category}</Badge>
        <Badge tone={statusTone[task.status]}>{STATUS_LABEL[task.status]}</Badge>
        {task.demo ? <Badge tone="warning">Demo task</Badge> : null}
      </div>
      <h1 className="mt-3 break-words font-display text-[1.7rem] leading-tight tracking-tight sm:text-4xl">{task.title}</h1>
      <p className="mt-3 inline-flex max-w-full items-center gap-1.5 rounded-full bg-accent/10 px-3 py-1 text-sm font-semibold tabular-nums text-accent">
        <Coins className="size-4" aria-hidden />
        {task.reward.toLocaleString("en-US")} G$ reward
      </p>

      <Card className="mt-6 border-border/80 shadow-none">
        <CardContent className="space-y-5 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-lg">The work</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground">{task.description}</p>
          </div>
          <dl className="grid gap-3 border-t border-border pt-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Posted by</dt>
              <dd className="mt-0.5 font-medium">{task.posterName}</dd>
            </div>
            <div>
              <dt className="text-xs uppercase tracking-wide text-muted-foreground">Posted</dt>
              <dd className="mt-0.5">{longDate(task.fundedAt)}</dd>
            </div>
            {task.deadline ? (
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Due</dt>
                <dd className="mt-0.5">{longDate(task.deadline)}</dd>
              </div>
            ) : null}
            {task.workerName ? (
              <div>
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">Worker</dt>
                <dd className="mt-0.5 font-medium">{task.workerName}</dd>
              </div>
            ) : null}
          </dl>
          {task.submission ? (
            <div className="rounded-lg border border-border bg-muted/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Work submitted</p>
              <p className="mt-1.5 whitespace-pre-wrap text-sm">{task.submission}</p>
              {task.paidAt ? <p className="mt-2 text-xs text-muted-foreground">Approved {longDate(task.paidAt)} · {task.reward.toLocaleString("en-US")} G$ paid</p> : null}
            </div>
          ) : null}
        </CardContent>
      </Card>

      <div className="mt-6">
        <IdentityBar />
      </div>

      {done ? (
        <Notice tone="success" title="Done" className="mt-4">
          {done}
        </Notice>
      ) : null}
      {error ? (
        <Notice tone="danger" title="That did not go through" className="mt-4">
          {error}
        </Notice>
      ) : null}

      <Card className="mt-4 border-border/80 shadow-none">
        <CardContent className="p-5 sm:p-6">
          {open && role === "visitor" ? (
            <>
              <h2 className="font-display text-lg">Accept this task</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Take it on and it moves to your accepted list. The reward is held until the poster approves the work.
              </p>
              <Button className="mt-4 h-11 w-full sm:w-auto" onClick={() => void accept()} disabled={busy}>
                {busy ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
                {busy ? "Accepting…" : "Accept task"}
              </Button>
            </>
          ) : null}

          {open && mine ? (
            <p className="text-sm text-muted-foreground">
              This is your task and nobody has accepted it yet. Share the link and check back here to approve the work.
            </p>
          ) : null}

          {myWork && (task.status === "open" || task.status === "changes") ? (
            <>
              <h2 className="font-display text-lg">Send your work</h2>
              <p className="mt-1 text-sm text-muted-foreground">A sentence or two about what you finished, or where the poster can find it.</p>
              <Textarea
                className="mt-3"
                rows={4}
                value={work}
                onChange={(e) => setWork(e.target.value)}
                placeholder="Finished the logo, two versions on a link, plus the WhatsApp square version."
                aria-label="Your submission"
              />
              <Button className="mt-4 h-11 w-full sm:w-auto" onClick={() => void submit()} disabled={busy || work.trim().length < 10}>
                <Send className="size-4" aria-hidden />
                {busy ? "Sending…" : "Submit work"}
              </Button>
            </>
          ) : null}

          {mine && task.status === "submitted" ? (
            <>
              <h2 className="font-display text-lg">Review the work</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Happy with it? Approving marks the {task.reward.toLocaleString("en-US")} G$ reward paid to {task.workerName}.
              </p>
              <div className="mt-4 flex flex-wrap gap-3">
                <Button className="h-11 w-full sm:w-auto" onClick={() => void approve()} disabled={busy}>
                  <Check className="size-4" aria-hidden />
                  {busy ? "Approving…" : "Approve and pay"}
                </Button>
                <Button variant="outline" className="h-11 w-full sm:w-auto" onClick={() => void requestChanges()} disabled={busy}>
                  <RotateCcw className="size-4" aria-hidden />
                  Request changes
                </Button>
              </div>
            </>
          ) : null}

          {myWork && task.status === "submitted" ? (
            <p className="text-sm text-muted-foreground">Your work is with the poster. You will see the reward marked paid here once they approve.</p>
          ) : null}

          {task.status === "paid" ? (
            <p className="text-sm text-muted-foreground">
              This task is finished and paid: {task.reward.toLocaleString("en-US")} G$ to {task.workerName}.
            </p>
          ) : null}

          {!mine && !myWork && task.status !== "paid" ? (
            <p className="text-sm text-muted-foreground">
              Someone has already taken this task. Pick a profile above to take another from the board.
            </p>
          ) : null}
        </CardContent>
      </Card>
    </div>
  );
}
