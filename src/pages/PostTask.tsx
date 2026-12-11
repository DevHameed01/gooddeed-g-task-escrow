import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Loader2, Send } from "lucide-react";
import { Button } from "../components/ui/button";
import { Card, CardContent } from "../components/ui/card";
import { IdentityBar } from "../components/IdentityBar";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Notice } from "../components/ui/notice";
import { Select } from "../components/ui/select";
import { Textarea } from "../components/ui/textarea";
import { errorMessage } from "../lib/format";
import { useCollection } from "../lib/useDb";
import { useIdentity } from "../lib/useIdentity";
import { CATEGORIES, type TaskValue } from "../lib/tasks";

/** Post a task: what needs doing, in which category, and the G$ reward held until the poster approves. */
export default function PostTask() {
  const identity = useIdentity();
  const tasks = useCollection<TaskValue>("tasks", { enabled: identity.signedIn, orderBy: "createdAt", dir: "desc" });

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [reward, setReward] = useState("");
  const [deadline, setDeadline] = useState("");
  const [name, setName] = useState(identity.hasPick ? identity.name : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [held, setHeld] = useState<number | null>(null);

  const rewardNumber = Number(reward);
  const valid = title.trim().length >= 4 && description.trim().length >= 20 && rewardNumber > 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!valid) {
      setError("Add a title, at least a sentence of description, and a reward above zero.");
      return;
    }
    if (!identity.signedIn) {
      setError("Sign in first so the board knows who posted the task.");
      return;
    }
    setSaving(true);
    try {
      if (!identity.hasPick) await identity.pickDemoProfile();
      const posterName = (name.trim() || identity.name || "GoodDeed member").slice(0, 60);
      await identity.saveName(posterName);
      const value: TaskValue = {
        title: title.trim().slice(0, 120),
        description: description.trim().slice(0, 1200),
        category,
        reward: Math.round(rewardNumber),
        poster: posterName,
        posterName,
        status: "open",
        deadline: deadline || undefined,
        fundedAt: new Date().toISOString(),
        demo: false,
      };
      await tasks.add(value);
      setHeld(value.reward);
      setTitle("");
      setDescription("");
      setReward("");
      setDeadline("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 pb-16 pt-8 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft className="size-4" aria-hidden />
        Back to the board
      </Link>
      <h1 className="mt-4 font-display text-3xl tracking-tight sm:text-4xl">Post a task</h1>
      <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted-foreground">
        Say what needs doing and what it is worth in G$. The reward stays on hold until you approve the finished work.
      </p>

      <div className="mt-6">
        <IdentityBar />
      </div>

      {!identity.signedIn && !identity.loading ? (
        <Notice tone="info" title="Pick a demo profile to post" className="mt-4">
          Posting needs a profile on this board. Use the button above, then fill in the task below.
        </Notice>
      ) : null}

      {held !== null ? (
        <Notice tone="success" title="Task posted" className="mt-4" action={<Link to="/" className="shrink-0 text-sm font-medium underline underline-offset-4">See the board</Link>}>
          {held.toLocaleString("en-US")} G$ held in demo escrow. It is marked paid when you approve the finished work.
        </Notice>
      ) : null}

      <Card className="mt-6 border-border/80 shadow-none">
        <CardContent className="p-5 sm:p-6">
          <form className="space-y-5" onSubmit={submit}>
            <div>
              <Label htmlFor="task-title">What needs doing?</Label>
              <Input
                id="task-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Design a logo for the market co-op"
                maxLength={120}
                className="mt-1.5 h-11"
                required
              />
            </div>

            <div>
              <Label htmlFor="task-description">Describe the work</Label>
              <Textarea
                id="task-description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What is the job, what do you need back, and where does it go? Mention tools, files or a meeting place."
                rows={6}
                maxLength={1200}
                className="mt-1.5"
                required
              />
              <p className="mt-1 text-xs text-muted-foreground">{description.trim().length} of 1200 characters</p>
            </div>

            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <Label htmlFor="task-category">Category</Label>
                <Select id="task-category" value={category} onChange={(e) => setCategory(e.target.value)} className="mt-1.5 h-11">
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <Label htmlFor="task-reward">Reward (G$)</Label>
                <Input
                  id="task-reward"
                  value={reward}
                  onChange={(e) => setReward(e.target.value.replace(/[^0-9]/g, ""))}
                  inputMode="numeric"
                  placeholder="250"
                  className="mt-1.5 h-11 tabular-nums"
                  required
                />
              </div>
              <div>
                <Label htmlFor="task-deadline">Due date (optional)</Label>
                <Input
                  id="task-deadline"
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  className="mt-1.5 h-11"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="task-name">Your name on the board</Label>
              <Input
                id="task-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="What should people call you?"
                maxLength={60}
                className="mt-1.5 h-11"
              />
            </div>

            {rewardNumber > 0 ? (
              <div className="rounded-lg border border-border bg-muted/50 p-4 text-sm">
                <p className="font-medium">Reward held: {rewardNumber.toLocaleString("en-US")} G$</p>
                <p className="mt-1 text-muted-foreground">
                  Demo mode: the reward is recorded with the task and marked paid when you approve it. Real escrow arrives with the contract.
                </p>
              </div>
            ) : null}

            {error ? (
              <Notice tone="danger" title="The task was not posted">
                {error}
              </Notice>
            ) : null}

            <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
              <Button type="submit" size="lg" className="h-11" disabled={saving || !valid}>
                {saving ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
                {saving ? "Posting…" : "Post task"}
              </Button>
              <Link to="/" className="text-sm text-muted-foreground underline-offset-4 hover:underline">
                Cancel
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
