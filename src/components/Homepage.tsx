import { ArrowRight, Sprout } from "lucide-react";
import { Badge } from "./ui/badge";
import { Button } from "./ui/button";
import { Notice } from "./ui/notice";
import { Board, BoardError, BoardSkeleton } from "./Board";
import { IdentityBar } from "./IdentityBar";
import { useIdentity } from "../lib/useIdentity";
import type { TaskRecord } from "../lib/tasks";

/** The home page: what GoodDeed is, then the live board. The page's pieces are wired in App.tsx. */
export function HomeHero() {
  return (
    <section className="relative overflow-hidden border-b border-border">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(115%_85%_at_88%_-10%,color-mix(in_oklab,var(--color-accent)_14%,transparent),transparent_62%)]"
      />
      <div className="relative mx-auto grid w-full max-w-6xl gap-10 px-4 pb-12 pt-8 sm:px-6 sm:pb-14 sm:pt-14 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pb-20">
          <div className="min-w-0">
          <Badge className="max-w-full gap-2 rounded-full border border-border bg-card px-3 py-1 text-left text-[11px] font-medium leading-snug text-muted-foreground sm:text-xs">
            <span className="size-1.5 shrink-0 rounded-full bg-warning" aria-hidden />
            <span className="min-w-0">Demo preview, no real money yet</span>
          </Badge>
          <h1 className="mt-4 break-words font-display text-[1.85rem] leading-[1.1] tracking-tight sm:mt-5 sm:text-6xl sm:leading-[1.05]">
            Everyday skills, <br className="hidden sm:block" />
            paid in G$.
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:mt-5 sm:text-lg">
            A community notice board on Celo. Post a piece of useful work with a GoodDollar reward, someone accepts it, and the reward waits until you approve the finished job.
          </p>
          <div className="mt-6 flex w-full flex-col gap-2.5 sm:mt-7 sm:max-w-none sm:flex-row sm:flex-wrap sm:gap-3">
            <Button
              size="lg"
              className="h-12 w-full shrink-0 whitespace-nowrap sm:w-auto"
              onClick={() => document.getElementById("board-title")?.scrollIntoView({ behavior: "smooth", block: "start" })}
            >
              Browse tasks
              <ArrowRight className="size-4" aria-hidden />
            </Button>
            <a
              href="#/post"
              className="inline-flex h-12 w-full shrink-0 items-center justify-center whitespace-nowrap rounded-md border border-border bg-background px-6 text-sm font-medium transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 outline-none sm:w-auto"
            >
              Post a task
            </a>
          </div>
          <ul className="mt-6 flex list-none flex-col gap-2 text-xs text-muted-foreground sm:mt-8 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-5 sm:gap-y-2 sm:text-sm">
            <li className="flex items-start gap-2">
              <Sprout className="mt-0.5 size-3.5 shrink-0 text-accent sm:size-4" aria-hidden />
              <span className="min-w-0">GoodDollar rewards</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span className="min-w-0">Reward held until approval</span>
            </li>
            <li className="flex items-start gap-2">
              <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-accent" aria-hidden />
              <span className="min-w-0">Poster approves the work</span>
            </li>
          </ul>
        </div>

        <div className="relative hidden lg:block" aria-hidden>
          <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-accent/5" />
          <div className="-rotate-2 rounded-xl border border-border bg-card p-5 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <Badge className="border border-border bg-muted/70 text-muted-foreground">Design</Badge>
              <span className="rounded-full bg-accent/10 px-2.5 py-1 text-sm font-semibold tabular-nums text-accent">250 G$</span>
            </div>
            <h2 className="mt-3 font-display text-xl">Design a logo for the market co-op</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Fourteen traders need a wordmark for their sign and a WhatsApp catalogue.
            </p>
            <div className="mt-4 flex items-center justify-between border-t border-border pt-4 text-xs text-muted-foreground">
              <span>Posted by GoodDeed Board</span>
              <span>Due in a week</span>
            </div>
            <div className="mt-4 rounded-lg bg-muted px-4 py-2.5 text-center text-sm font-medium">Accept task</div>
          </div>
          <div className="ml-10 mt-4 w-[88%] rotate-1 rounded-xl border border-border bg-card p-4 shadow-sm">
            <div className="flex items-center justify-between gap-3">
              <Badge tone="success">Paid</Badge>
              <span className="font-display text-2xl tabular-nums">180 G$</span>
            </div>
            <p className="mt-1.5 text-sm text-muted-foreground">Tutor a JSS student in maths · approved by the poster</p>
          </div>
        </div>
      </div>
    </section>
  );
}

export function DemoBanner() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-6 sm:px-6">
      <Notice tone="warning" title="Demo mode">
        Tasks, rewards and approvals are saved in this browser only. Live G$ escrow and payments on Celo arrive with the contract: nothing you do here moves real money.
      </Notice>
    </div>
  );
}

export function BoardSection({
  tasks,
  loading,
  error,
  hasPick,
  identityName,
  onAccept,
  accepting,
}: {
  tasks: TaskRecord[];
  loading: boolean;
  error: string | null;
  hasPick: boolean;
  identityName: string;
  onAccept: (record: TaskRecord) => Promise<void>;
  accepting?: boolean;
}) {
  if (loading) return <BoardSkeleton />;
  if (error) return <BoardError message={error} />;
  return (
    <Board tasks={tasks} identityName={identityName} hasPick={hasPick} onAccept={onAccept} accepting={accepting} />
  );
}

export function HomeIdentity() {
  const identity = useIdentity();
  return (
    <div className="mx-auto w-full max-w-6xl px-4 pt-8 sm:px-6">
      <IdentityBar />
      {identity.error && !identity.signedIn ? <Notice tone="danger" className="mt-3">{identity.error}</Notice> : null}
    </div>
  );
}
