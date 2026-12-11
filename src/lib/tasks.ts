import type { DbRecord } from "./db";

export type TaskStatus = "open" | "taken" | "submitted" | "changes" | "paid";

/** One task on the GoodDeed board. Reward is in whole G$ (demo amounts, not real money yet). */
export interface TaskValue {
  title: string;
  description: string;
  category: string;
  /** Whole G$ the poster has set aside for the worker. */
  reward: number;
  /** The account that posted it. */
  poster: string;
  posterName: string;
  /** The account that accepted it, empty until someone does. */
  worker?: string;
  workerName?: string;
  status: TaskStatus;
  submission?: string;
  /** YYYY-MM-DD, optional. */
  deadline?: string;
  fundedAt: string;
  acceptedAt?: string;
  submittedAt?: string;
  changedAt?: string;
  paidAt?: string;
  /** True for the seeded examples that come with the app. */
  demo: boolean;
}

export type TaskRecord = DbRecord<TaskValue>;

export interface ProfileValue {
  name: string;
  bio: string;
  demo: boolean;
}

export const CATEGORIES = ["Design", "Programming", "Tutoring", "Writing", "Volunteering", "Community"] as const;
export type Category = (typeof CATEGORIES)[number];

export const STATUS_LABEL: Record<TaskStatus, string> = {
  open: "Open",
  taken: "In progress",
  submitted: "Waiting for review",
  changes: "Changes requested",
  paid: "Paid",
};

export const statusTone: Record<TaskStatus, "default" | "success" | "warning" | "danger"> = {
  open: "default",
  taken: "default",
  submitted: "warning",
  changes: "danger",
  paid: "success",
};

/** How the seeded board shows who posted each example task. */
export const POSTER_LABEL = "GoodDeed Board";
export const WORKER_LABEL = "GoodDeed Demo Worker";

export function dayStamp(daysAgo = 0): string {
  const d = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
  return d.toISOString().slice(0, 10);
}

function iso(daysAgo: number, hours = 0): string {
  return new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000 - hours * 60 * 60 * 1000).toISOString();
}

/** The examples that make the board useful on the first visit. Each one is a normal task record. */
export function demoTasks(): Array<{ key: string; value: TaskValue }> {
  return [
    {
      key: "demo.logo",
      value: {
        title: "Design a logo for the market co-op",
        description:
          "We are fourteen traders who share a stall in Bodija market. We need a simple wordmark we can paint on our sign and use on a WhatsApp catalogue. Two rounds of changes welcome.",
        category: "Design",
        reward: 250,
        poster: POSTER_LABEL,
        posterName: POSTER_LABEL,
        status: "open",
        deadline: dayStamp(-7),
        fundedAt: iso(1, 3),
        demo: true,
      },
    },
    {
      key: "demo.maths",
      value: {
        title: "Tutor a JSS student in maths twice a week",
        description:
          "My daughter is in JSS2 and struggles with fractions and algebra. Two one-hour sessions a week, in person at our compound in Akoka or over a video call. Saturdays are best.",
        category: "Tutoring",
        reward: 180,
        poster: POSTER_LABEL,
        posterName: POSTER_LABEL,
        status: "open",
        fundedAt: iso(1, 8),
        demo: true,
      },
    },
    {
      key: "demo.register",
      value: {
        title: "Fix a small bug in a Next.js registration form",
        description:
          "Our signup form loses the phone number when someone goes back a step. The code is on GitHub, about forty lines in one component. A pull request with the fix is all we need.",
        category: "Programming",
        reward: 400,
        poster: POSTER_LABEL,
        posterName: POSTER_LABEL,
        status: "open",
        deadline: dayStamp(-5),
        fundedAt: iso(2, 1),
        demo: true,
      },
    },
    {
      key: "demo.report",
      value: {
        title: "Write a one-page report on our clean-up day",
        description:
          "We collected plastic along the canal with about sixty volunteers. Please write 400 words and a short photo caption list we can send to our sponsors and post on Facebook.",
        category: "Writing",
        reward: 120,
        poster: POSTER_LABEL,
        posterName: POSTER_LABEL,
        status: "open",
        fundedAt: iso(2, 6),
        demo: true,
      },
    },
    {
      key: "demo.paint",
      value: {
        title: "Help repaint the primary school library",
        description:
          "Two classrooms worth of bookshelves need a new coat of paint before term starts. Paint and brushes are provided. We need four people for one Saturday morning.",
        category: "Volunteering",
        reward: 150,
        poster: POSTER_LABEL,
        posterName: POSTER_LABEL,
        status: "open",
        deadline: dayStamp(-10),
        fundedAt: iso(3, 2),
        demo: true,
      },
    },
    {
      key: "demo.weekend",
      value: {
        title: "Organise a weekend beach clean-up in Badagry",
        description:
          "Coordinate sixty volunteers for a Saturday morning along the water: a short plan for the route, what to supply, and a way to count what we collect.",
        category: "Community",
        reward: 300,
        poster: POSTER_LABEL,
        posterName: POSTER_LABEL,
        status: "submitted",
        worker: WORKER_LABEL,
        workerName: WORKER_LABEL,
        submission: "Shared the plan with four pick-up points, a supply list and a sign-in sheet for counting bags.",
        fundedAt: iso(5),
        acceptedAt: iso(4, 2),
        submittedAt: iso(1, 1),
        demo: true,
      },
    },
  ];
}

/**
 * Put the example tasks on an empty board, once. Each demo key is written separately, so running it
 * again only fills in examples that are missing and never overwrites real work.
 */
export async function seedDemoTasks(store: {
  records: TaskRecord[];
  put: (key: string, value: TaskValue) => Promise<unknown>;
}): Promise<void> {
  const existing = new Set(store.records.map((r) => r.key));
  const seeds = demoTasks().filter((seed) => !existing.has(seed.key));
  for (const seed of seeds) {
    await store.put(seed.key, seed.value);
  }
}

export function isOpen(value: TaskValue): boolean {
  return value.status === "open" && !value.worker;
}

/** Whether this account may accept the task (anyone except the poster, while it is open). */
export function canAccept(value: TaskValue, account: string): boolean {
  return isOpen(value) && value.poster !== account;
}

/** A task's key path for links. */
export function taskPath(key: string): string {
  return "/task/" + encodeURIComponent(key);
}
