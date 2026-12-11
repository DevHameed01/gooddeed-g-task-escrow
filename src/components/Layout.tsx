import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, Sprout } from "lucide-react";
import { useState } from "react";
import { Sheet, SheetClose, SheetContent, SheetHeader, SheetTitle } from "./ui/sheet";
import { Avatar } from "./ui/avatar";
import { useIdentity } from "../lib/useIdentity";

const links = [
  { to: "/", label: "Task board", end: true },
  { to: "/post", label: "Post a task" },
  { to: "/about", label: "About GoodDeed" },
];

function Mark() {
  return (
    <span className="grid size-9 place-items-center rounded-lg bg-primary text-primary-foreground">
      <Sprout className="size-5" aria-hidden />
    </span>
  );
}

export default function Layout() {
  const location = useLocation();
  const identity = useIdentity();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    window.scrollTo(0, 0);
    setMenuOpen(false);
  }, [location.pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-3 px-4 sm:px-6">
          <NavLink to="/" end className="flex items-center gap-2.5 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 rounded-lg" aria-label="GoodDeed home">
            <Mark />
            <span className="font-display text-xl font-semibold tracking-tight">GoodDeed</span>
          </NavLink>

          <nav className="ml-6 hidden items-center gap-1 md:flex" aria-label="Main">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  "rounded-md px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring/40 " +
                  (isActive ? "bg-muted font-medium text-foreground" : "text-muted-foreground hover:text-foreground")
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-2">
            {identity.hasPick ? (
              <span className="hidden items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3 text-sm sm:inline-flex">
                <Avatar name={identity.name} size={26} />
                <span className="max-w-32 truncate font-medium">{identity.name}</span>
              </span>
            ) : null}
            <NavLink
              to="/post"
              className="hidden rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-90 outline-none focus-visible:ring-2 focus-visible:ring-ring/40 sm:inline-flex"
            >
              Post a task
            </NavLink>
            <button
              type="button"
              aria-label="Menu"
              onClick={() => setMenuOpen(true)}
              className="grid size-11 place-items-center rounded-md text-foreground outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring/40 md:hidden"
            >
              <Menu className="size-5" aria-hidden />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="mt-16 border-t border-border bg-sand text-sand-foreground">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Mark />
              <span className="font-display text-lg font-semibold">GoodDeed</span>
            </div>
            <p className="mt-3 max-w-sm text-sm leading-relaxed">
              A community task board on Celo. Skills and good actions in, GoodDollar out, kept honest by people approving their own work.
            </p>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-70">The board</p>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <NavLink to="/" end className="underline-offset-4 hover:underline">
                  Open tasks
                </NavLink>
              </li>
              <li>
                <NavLink to="/post" className="underline-offset-4 hover:underline">
                  Post a task
                </NavLink>
              </li>
              <li>
                <NavLink to="/about" className="underline-offset-4 hover:underline">
                  How payouts work
                </NavLink>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest opacity-70">This build</p>
            <p className="mt-3 text-sm leading-relaxed">
              Demo mode. Tasks and rewards are saved in this browser and are not real G$. Live escrow on Celo comes with the contract.
            </p>
          </div>
        </div>
      </footer>

      <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
        <SheetContent side="right" className="gap-2">
          <SheetHeader>
            <SheetTitle>GoodDeed</SheetTitle>
          </SheetHeader>
          <nav className="flex flex-col" aria-label="Menu">
            {links.map((link) => (
              <SheetClose asChild key={link.to}>
                <NavLink to={link.to} end={link.end} className="rounded-md px-2 py-3 text-base hover:bg-muted">
                  {link.label}
                </NavLink>
              </SheetClose>
            ))}
          </nav>
          <p className="mt-auto text-xs text-muted-foreground">Demo mode: no real money moves yet.</p>
        </SheetContent>
      </Sheet>
    </div>
  );
}
