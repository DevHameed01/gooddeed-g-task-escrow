import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

export default function NotFound() {
  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-20 text-center sm:px-6 sm:py-28">
      <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">404</p>
      <h1 className="mt-3 font-display text-4xl tracking-tight sm:text-5xl">This page wandered off</h1>
      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        No task lives at this address. The board is where the work is.
      </p>
      <Link
        to="/"
        className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
      >
        Back to the task board
        <ArrowRight className="size-4" aria-hidden />
      </Link>
    </div>
  );
}
