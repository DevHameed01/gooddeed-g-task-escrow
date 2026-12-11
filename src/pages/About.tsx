import { Link } from "react-router-dom";
import { ArrowRight, Coins, HandHeart, ShieldCheck, Sprout } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "../components/ui/accordion";
import { Badge } from "../components/ui/badge";
import { Notice } from "../components/ui/notice";

const steps = [
  { title: "Post and fund", body: "A trader, teacher or community group describes the work and sets a G$ reward. In demo mode the amount is held in a saved escrow note." },
  { title: "Someone accepts", body: "Another person takes the task and sees it in My accepted tasks, with the reward and the deadline in one place." },
  { title: "Work is submitted", body: "The worker writes what they did and how it can be checked, so nothing needs file uploads or chat." },
  { title: "The poster approves", body: "The poster reads the submission and either asks for changes or approves the work, which releases the reward." },
  { title: "Reward released", body: "On the live board the escrow contract pays G$ straight to the worker's wallet. In demo mode the task is marked Paid." },
];

const faqs = [
  {
    value: "gd",
    q: "What is G$?",
    a: "GoodDollar (G$) is a digital token on Celo that anyone can claim daily, meant as a small basic income. On GoodDeed it is the reward currency: people pay each other in G$ for useful work.",
  },
  {
    value: "done",
    q: "Who decides a task is done?",
    a: "The person who posted it. They read the submission, then approve it or ask for changes. There is no third-party arbitrator yet, so the reward only pays out on the poster's say so.",
  },
  {
    value: "when",
    q: "When will real payments start?",
    a: "In the next milestone, when the GoodDeed escrow contract is deployed on Celo: rewards are funded on chain, held by the contract, and paid out in real G$ when the poster approves.",
  },
  {
    value: "profile",
    q: "How do I get a demo profile?",
    a: "Open the board and use the demo profile bar, or press Pick a demo profile on any task. Every demo profile can post, accept, submit and approve, so you can walk through both sides of a task by switching profiles.",
  },
];

export default function About() {
  return (
    <div>
      <section className="relative overflow-hidden border-b border-border bg-sand text-sand-foreground">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_10%_-20%,color-mix(in_oklab,var(--color-accent)_18%,transparent),transparent_60%)]"
        />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
          <Badge className="gap-2 rounded-full border border-sand-foreground/20 bg-card/70 px-3 py-1 text-xs font-medium">
            <Sprout className="size-3.5 text-accent" aria-hidden />
            About GoodDeed
          </Badge>
          <h1 className="mt-5 max-w-3xl font-display text-4xl leading-[1.06] tracking-tight sm:text-6xl">
            Useful work deserves a reward that is already waiting.
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed opacity-80 sm:text-lg">
            GoodDeed is a community notice board for the skills people already have. Somebody needs a logo, a fixed bug, a tutor or an extra pair of hands; somebody else has an hour to spare. The reward in G$ is set aside first, so the person doing the work knows it is there.
          </p>
        </div>
      </section>

      <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <h2 className="font-display text-3xl tracking-tight">How it works</h2>
            <ol className="mt-6 space-y-5">
              {steps.map((step, i) => (
                <li key={step.title} className="flex gap-4">
                  <span className="grid size-9 shrink-0 place-items-center rounded-full border border-border bg-card font-display text-base tabular-nums">
                    {i + 1}
                  </span>
                  <div>
                    <p className="font-medium">{step.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{step.body}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Link
              to="/"
              className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
            >
              Browse the task board
              <ArrowRight className="size-4" aria-hidden />
            </Link>
          </div>

          <div className="space-y-4">
            <Notice tone="warning" title="This board is a demo">
              Tasks, rewards and approvals are saved in this browser only. Nothing you do here moves real money, and any G$ amounts are illustrative.
            </Notice>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-border bg-card p-5">
                <Coins className="size-5 text-accent" aria-hidden />
                <h2 className="mt-3 font-display text-xl">Demo today</h2>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                  <li>Posting, accepting, submitting and approving</li>
                  <li>Saved tasks and reward amounts</li>
                  <li>Demo profiles to try both sides</li>
                </ul>
              </div>
              <div className="rounded-xl border border-border bg-card p-5">
                <ShieldCheck className="size-5 text-accent" aria-hidden />
                <h2 className="mt-3 font-display text-xl">Coming with the contract</h2>
                <ul className="mt-2 space-y-1.5 text-sm leading-relaxed text-muted-foreground">
                  <li>Live escrow of G$ on Celo</li>
                  <li>Real GoodDollar payments on approval</li>
                  <li>Wallets owning their own tasks</li>
                </ul>
              </div>
            </div>

            <div className="rounded-xl border border-border bg-card p-5">
              <div className="flex items-center gap-2">
                <HandHeart className="size-5 text-accent" aria-hidden />
                <h2 className="font-display text-xl">Questions</h2>
              </div>
              <Accordion type="single" collapsible className="mt-2">
                {faqs.map((faq) => (
                  <AccordionItem key={faq.value} value={faq.value}>
                    <AccordionTrigger>{faq.q}</AccordionTrigger>
                    <AccordionContent>{faq.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
