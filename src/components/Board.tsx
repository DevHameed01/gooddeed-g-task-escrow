import { ArrowRight, Coins, Loader2, ShieldCheck, Sprout, Users } from "lucide-react";
import { useState } from "react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Notice } from "./ui/notice";
import { RefreshButton } from "./ui/refresh-button";
import { Select } from "./ui/select";
import { Skeleton } from "./ui/skeleton";

import { TaskCard, TaskRow } from "./TaskCard";
import { IdentityBar } from "./IdentityBar";
import { CATEGORIES, isOpen, type TaskRecord } from "../lib/tasks";

/**
 * The home page's working part: the counters, the board with its search and category filter, and the
 * lists of tasks this profile posted or accepted. It is the first screen after the hero.
 */
export function Board({
  tasks,
  identityName,
  hasPick,
  onAccept,
  accepting,
}: {
  tasks: TaskRecord[];
  identityName: string;
  hasPick: boolean;
  onAccept: (record: TaskRecord) => Promise<void>;
  accepting?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");

  const open = tasks.filter((t) => isOpen(t.value));
  const paid = tasks.filter((t) => t.value.status === "paid");
  const people = new Set(tasks.map((t) => t.value.posterName).concat(tasks.map((t) => t.value.workerName ?? "")).filter(Boolean));
  const rewardOnBoard = open.reduce((sum, t) => sum + t.value.reward, 0);

  const needle = query.trim().toLowerCase();
  const shown = open
    .filter((t) => category === "All" || t.value.category === category)
    .filter(
      (t) =>
        !needle ||
        t.value.title.toLowerCase().includes(needle) ||
        t.value.description.toLowerCase().includes(needle) ||
        t.value.category.toLowerCase().includes(needle),
    )
    .sort((a, b) => a.value.reward - b.value.reward);

  const mine = hasPick ? tasks.filter((t) => t.value.posterName === identityName) : [];
  const taken = hasPick ? tasks.filter((t) => t.value.workerName === identityName) : [];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-8 px-3 pb-16 pt-8 sm:space-y-10 sm:px-6">
      <section aria-label="Numbers on the board">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
          <Stat icon={<Sprout className="size-4" aria-hidden />} label="Open tasks" value={String(open.length)} />
          <Stat icon={<Coins className="size-4" aria-hidden />} label="G$ on the board" value={rewardOnBoard.toLocaleString("en-US")} />
          <Stat icon={<ShieldCheck className="size-4" aria-hidden />} label="Tasks completed" value={String(paid.length)} />
          <Stat icon={<Users className="size-4" aria-hidden />} label="People earning" value={String(people.size)} />
        </div>
      </section>

      <section aria-labelledby="board-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="board-title" className="font-display text-2xl tracking-tight sm:text-3xl">
              Open tasks
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {shown.length === open.length
                ? open.length + " tasks waiting for someone to pick them up."
                : "Showing " + shown.length + " of " + open.length + " open tasks."}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <RefreshButton />
          </div>
        </div>

        <div className="mt-5 grid gap-3 rounded-xl border border-border bg-card p-4 sm:grid-cols-[1fr_12rem]">
          <div className="min-w-0">
            <Label htmlFor="task-search" className="text-xs uppercase tracking-wide text-muted-foreground">
              Search tasks
            </Label>
            <Input
              id="task-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tasks…"
              className="mt-1.5 h-11 w-full text-base placeholder:text-muted-foreground sm:text-sm"
            />
          </div>
          <div>
            <Label htmlFor="task-category" className="text-xs uppercase tracking-wide text-muted-foreground">
              Category
            </Label>
            <Select id="task-category" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 h-11">
              <option value="All">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {shown.length ? (
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((record) => (
              <TaskCard
                key={record.key}
                record={record}
                identityName={identityName}
                onAccept={() => onAccept(record)}
                accepting={accepting}
              />
            ))}
          </div>
        ) : (
          <div className="mt-5 rounded-xl border border-dashed border-border bg-card p-6 text-center sm:p-10">
            <p className="font-display text-xl">No open tasks match</p>
            <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
              Try another category, or post the first one.
            </p>
            <Button variant="outline" className="mt-4" onClick={() => { setQuery(""); setCategory("All"); }}>
              Clear filters
            </Button>
          </div>
        )}
      </section>

      {hasPick ? (
        <div className="grid gap-8 lg:grid-cols-2">
          <section aria-labelledby="posted-title">
            <div className="flex items-center justify-between gap-2">
              <h2 id="posted-title" className="font-display text-xl tracking-tight">
                My posted tasks
              </h2>
              <RefreshButton />
            </div>
            {mine.length ? (
              <div className="mt-3 space-y-2">
                {mine.map((r) => (
                  <TaskRow key={r.key} record={r} />
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-lg border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
                Nothing posted yet.{" "}
                <a href="#/post" className="font-medium text-accent underline underline-offset-4">
                  Post a task
                </a>{" "}
                and the reward is held until you approve the work.
              </p>
            )}
          </section>

          <section aria-labelledby="taken-title">
            <div className="flex items-center justify-between gap-2">
              <h2 id="taken-title" className="font-display text-xl tracking-tight">
                My accepted tasks
              </h2>
              <RefreshButton />
            </div>
            {taken.length ? (
              <div className="mt-3 space-y-2">
                {taken.map((r) => (
                  <TaskRow key={r.key} record={r} />
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-lg border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
                Nothing taken yet. Accept a task above and it will show here while you work on it.
              </p>
            )}
          </section>
        </div>
      ) : null}

      <section aria-labelledby="how-title" className="overflow-hidden rounded-2xl bg-primary px-5 py-10 text-primary-foreground sm:px-10">
        <h2 id="how-title" className="font-display text-2xl tracking-tight sm:text-3xl">
          How a reward moves
        </h2>
        <div className="mt-6 grid gap-6 sm:grid-cols-3">
          {[
            { t: "Fund", d: "The poster sets the G$ amount for the job. In this demo it is shown as held, never charged." },
            { t: "Do", d: "Someone accepts the task and submits the finished work with a short note." },
            { t: "Approve", d: "The poster reviews the work and releases the reward. Only the poster decides." },
          ].map((step, i) => (
            <div key={step.t}>
              <span className="grid size-9 place-items-center rounded-full border border-primary-foreground/30 font-display text-base">{i + 1}</span>
              <h3 className="mt-3 font-display text-xl">{step.t}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-primary-foreground/80">{step.d}</p>
            </div>
          ))}
        </div>
        <a href="#/about" className="mt-8 inline-flex items-center gap-2 text-sm font-medium underline underline-offset-4">
          How GoodDeed fits with GoodDollar <ArrowRight className="size-4" aria-hidden />
        </a>
      </section>
    </div>
  );
}

function Stat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card className="rounded-xl border-border/80 shadow-none">
      <CardContent className="flex min-w-0 items-center gap-2 p-3 sm:gap-3 sm:p-4">
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent sm:size-10 sm:rounded-xl [&_svg]:size-3.5 sm:[&_svg]:size-4">
          {icon}
        </span>
        <div className="min-w-0">
          <p className="font-display text-lg leading-none tabular-nums sm:text-2xl">{value}</p>
          <p className="mt-1 text-[11px] leading-tight text-muted-foreground sm:text-xs">{label}</p>
        </div>
      </CardContent>
    </Card>
  );
}

/** A loading stand-in for the board while its tasks arrive. */
export function BoardSkeleton() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pb-16 pt-8 sm:px-6">
      <div className="grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-[64px] sm:h-[74px]" />
        ))}
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="h-64" />
        ))}
      </div>
    </div>
  );
}

export function BoardError({ message }: { message: string }) {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6">
      <Notice tone="danger" title="The board could not load">
        {message}
      </Notice>
    </div>
  );
}

export { Loader2, Badge };
