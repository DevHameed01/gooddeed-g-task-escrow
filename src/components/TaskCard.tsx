import { useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, Coins, Loader2 } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { STATUS_LABEL, statusTone, taskPath, type TaskRecord } from "../lib/tasks";

function shortDay(value?: string): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return value;
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** One card on the board: category, title, reward and the one action that fits. */
export function TaskCard({
  record,
  identityName,
  onAccept,
  accepting,
  disabled,
}: {
  record: TaskRecord;
  identityName: string;
  onAccept?: () => Promise<void> | void;
  accepting?: boolean;
  disabled?: boolean;
}) {
  const task = record.value;
  const [busy, setBusy] = useState(false);
  const mine = task.poster === (identityName || "");
  const open = task.status === "open" && !task.worker;

  async function accept() {
    if (!onAccept) return;
    setBusy(true);
    try {
      await onAccept();
    } finally {
      setBusy(false);
    }
  }

  return (
    <article className="group flex h-full flex-col rounded-xl border border-border bg-card p-5 transition-transform hover:-translate-y-0.5">
      <div className="flex items-start justify-between gap-3">
        <Badge className="border border-border bg-muted/70 text-muted-foreground">{task.category}</Badge>
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-accent/10 px-2.5 py-1 text-sm font-semibold tabular-nums text-accent">
          <Coins className="size-3.5" aria-hidden />
          {task.reward.toLocaleString("en-US")} G$
        </span>
      </div>
      <h3 className="mt-3 font-display text-xl leading-snug">
        <Link to={taskPath(record.key)} className="outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring/40">
          {task.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground">{task.description}</p>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
        <span>Posted by {task.posterName}</span>
        <span aria-hidden>·</span>
        <span className="inline-flex items-center gap-1">
          <CalendarDays className="size-3.5" aria-hidden />
          {shortDay(task.fundedAt) || "today"}
        </span>
        {task.deadline ? <span className="rounded-full border border-border px-2 py-0.5">Due {shortDay(task.deadline)}</span> : null}
      </div>
      <div className="mt-5 flex items-center gap-2 border-t border-border pt-4">
        {open && !mine ? (
          <Button size="lg" className="h-10 flex-1" onClick={() => void accept()} disabled={disabled || busy || accepting}>
            {busy || accepting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : null}
            {busy || accepting ? "Accepting…" : "Accept task"}
          </Button>
        ) : (
          <Link
            to={taskPath(record.key)}
            className="inline-flex h-10 flex-1 items-center justify-center rounded-md border border-border px-4 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 outline-none"
          >
            {mine && open ? "Your task" : "View task"}
          </Link>
        )}
      </div>
    </article>
  );
}

/** A compact row for the my-tasks lists, linking to the task. */
export function TaskRow({ record }: { record: TaskRecord }) {
  const task = record.value;
  return (
    <Link
      to={taskPath(record.key)}
      className="flex items-center gap-3 rounded-lg border border-border bg-card px-4 py-3 transition-colors hover:bg-muted/50 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
    >
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-medium">{task.title}</p>
        <p className="text-xs text-muted-foreground">
          {task.category}
          {task.workerName ? " · " + task.workerName : ""}
        </p>
      </div>
      <span className="shrink-0 text-sm font-semibold tabular-nums text-accent">{task.reward.toLocaleString("en-US")} G$</span>
      <Badge tone={statusTone[task.status]} className="shrink-0">
        {STATUS_LABEL[task.status]}
      </Badge>
    </Link>
  );
}
