import { useEffect, useState } from "react";
import { UserRound, Wallet } from "lucide-react";
import { useIdentity } from "../lib/useIdentity";
import { Avatar } from "./ui/avatar";
import { Button } from "./ui/button";
import { Notice } from "./ui/notice";
import { Select } from "./ui/select";
import { Skeleton } from "./ui/skeleton";

/**
 * Who you are on the board. A demo profile picker (the Curator, people saved on this browser, or a
 * newcomer) behind one wallet sign-in. Swapping to real wallet accounts happens with the contract.
 */
export function IdentityBar() {
  const identity = useIdentity();

  if (identity.loading) {
    return <Skeleton className="h-16 w-full" />;
  }

  if (!identity.signedIn) {
    return (
      <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-medium">Sign in to accept or post tasks</p>
          <p className="mt-0.5 text-sm text-muted-foreground">
            {identity.isPreview
              ? "Preview: one tap signs you in as a demo person. Nothing is sent and no wallet is needed."
              : "One wallet signature proves it is you. No transaction, no gas."}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={() => void identity.signIn()} disabled={identity.signingIn}>
            <Wallet className="size-4" aria-hidden />
            {identity.signingIn ? "Signing in…" : "Sign in with wallet"}
          </Button>
        </div>
        {identity.error ? <Notice tone="danger" className="sm:w-full">{identity.error}</Notice> : null}
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar name={identity.name} size={40} />
          <div className="min-w-0 flex-1">
            <label htmlFor="demo-profile" className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground sm:text-xs">
              Demo profile
            </label>
            <div className="mt-1 w-full max-w-xs">
              <Select
                id="demo-profile"
                value={identity.profileName ?? ""}
                onChange={(e) => void identity.choose(e.target.value)}
              >
                <option value=""></option>
                <option value="demo.board">GoodDeed Curator</option>
                {identity.profiles
                  .filter((p) => p.key !== "demo.board")
                  .map((p) => (
                    <option key={p.key} value={p.key}>
                      {p.name}
                    </option>
                  ))}
                <option value="newcomer">Newcomer (someone new)</option>
              </Select>
            </div>
          </div>
        </div>
        <div className="min-w-0 text-sm text-muted-foreground sm:shrink-0 sm:text-right">
          <p className="flex min-w-0 items-center gap-1.5 text-foreground">
            <UserRound className="size-4 text-accent" aria-hidden />
            <span className="min-w-0 truncate font-medium">{identity.name}</span>
          </p>
          <button
            type="button"
            onClick={() => void identity.signOut()}
            className="mt-1 text-xs underline underline-offset-4 hover:text-foreground"
          >
            Sign out
          </button>
        </div>
      </div>
      <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
        Everyone on this preview board shares one demo account, so the profile you pick decides which side of a task you see.
        The Curator posted the example tasks that are waiting for review.
      </p>
    </div>
  );
}

/** A tiny spacer helper used by pages that only need the bar when it is out of the way. */
export function useMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
