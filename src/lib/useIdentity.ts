import { useCallback, useSyncExternalStore } from "react";
import { useCollection, useDbSession } from "./useDb";
import type { ProfileValue } from "./tasks";

/**
 * Who you are on this demo board.
 *
 * GoodDeed keeps its tasks in GoodBuild's saved data, and a saved record can only be changed by the
 * account that wrote it (the poster accepts a task, the worker submits it, the poster approves it).
 * Without a contract in which each task names its poster and worker, the whole demo runs as one
 * demo account and the profile picker below decides which side of a task you are looking at.
 * Swap it for the wallet account once the escrow contract is live.
 */
export const DEMO_ACCOUNT = "demo:gooddeed";

/** How a task marks who posted or took it: the profile name they chose on the demo board. */
export const NEWCOMER_LABEL = "Newcomer";
const CURATOR: ProfileValue = {
  name: "GoodDeed Curator",
  bio: "Keeps the board tidy, approves the demo tasks that live on it.",
  demo: true,
};
const CURATOR_KEY = "demo.board";
const STORE_KEY = "gooddeed-demo-profile";
const NEWCOMER = "newcomer";
const VISITOR = "visitor";

function readStore(): string | null {
  try {
    return localStorage.getItem(STORE_KEY);
  } catch {
    return null;
  }
}
function writeStore(value: string | null) {
  try {
    if (value === null) localStorage.removeItem(STORE_KEY);
    else localStorage.setItem(STORE_KEY, value);
  } catch {
    // Private windows may refuse; the picker still works for this visit.
  }
}

const listeners = new Set<() => void>();
let pick: string | null = readStore();
let customName: string | null = null;
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
function setPick(next: string | null, name?: string) {
  pick = next;
  customName = name?.trim() ? name.trim() : null;
  writeStore(next);
  for (const listener of [...listeners]) listener();
}
const current = () => pick;

/** The saved profile names, so the picker knows who has used this browser. */
export function useIdentity() {
  const session = useDbSession();
  const profiles = useCollection<ProfileValue>("profiles", { enabled: session.signedIn, wallet: session.wallet ?? session.email });
  const name = useSyncExternalStore(subscribe, current, current);

  const choose = useCallback(async (next: string) => {
    if (next === NEWCOMER) setPick(NEWCOMER, NEWCOMER_LABEL);
    else if (next === "none") setPick(null);
    else if (next === CURATOR_KEY) setPick(CURATOR_KEY, CURATOR.name);
    else {
      const found = profiles.records.find((r) => r.key === next);
      if (found) setPick(next, found.value.name);
    }
  }, [profiles.records]);

  /** Sign in: a wallet signature when a wallet is there, or the demo account in the preview. */
  const signIn = useCallback(async () => {
    await session.signIn();
    if (readStore() === null) setPick(NEWCOMER, NEWCOMER_LABEL);
  }, [session]);

  const signOut = useCallback(async () => {
    setPick(null);
    await session.signOut();
  }, [session]);

  /** Sign in and pick a profile in one step, for the "Pick a demo profile" buttons. */
  const pickDemoProfile = useCallback(async () => {
    if (!session.signedIn) {
      try {
        await signIn();
      } catch {
        return;
      }
    }
    if (readStore() === null) await choose(NEWCOMER);
  }, [session.signedIn, signIn, choose]);

  const signedIn = session.signedIn;
  const isPick = signedIn && pick !== null;
  const display = !isPick ? "" : pick === CURATOR_KEY ? CURATOR.name : customName ?? NEWCOMER_LABEL;

  const saved = profiles.records
    .map((r) => ({ key: r.key, name: r.value.name, bio: r.value.bio }))
    .filter((p) => p.name);

  return {
    account: DEMO_ACCOUNT,
    name: signedIn ? display : "",
    profileName: pick,
    signedIn,
    hasPick: isPick,
    profiles: saved,
    loading: session.loading || (session.signedIn && !isPick),
    signingIn: session.signingIn,
    error: session.error,
    isPreview: session.isPreview,
    signIn,
    signOut,
    choose,
    pickDemoProfile,
    /** Save a display name for future visits, used by the post page. */
    saveName: async (newName: string) => {
      const clean = newName.trim();
      if (!clean) return;
      customName = clean;
      writeStore(pick ?? NEWCOMER);
      for (const listener of [...listeners]) listener();
      await profiles.put("me", { name: clean, bio: "", demo: false });
    },
  };
}

export type Identity = ReturnType<typeof useIdentity>;
