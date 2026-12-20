import { NavLink } from "react-router-dom";
import { GraduationCap, Play, Puzzle, UserRound, Users } from "lucide-react";
import { cn } from "@ply64/ui";
import { en } from "../../strings/en";

const ITEMS = [
  { to: "/play", label: en.nav.play, icon: Play },
  { to: "/puzzles", label: en.nav.puzzles, icon: Puzzle },
  { to: "/friends", label: en.nav.friends, icon: Users },
  { to: "/learn", label: en.nav.learn, icon: GraduationCap },
  { to: "/profile", label: en.nav.profile, icon: UserRound },
] as const;

/** Mobile bottom bar with five sections. */
export function BottomBar() {
  return (
    <nav
      aria-label={en.nav.bottomLabel}
      className="flex shrink-0 items-stretch justify-around border-t border-border bg-bg-1 pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {ITEMS.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            cn(
              "flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 px-1 text-[11px] font-semibold transition-colors duration-[var(--duration-fast)]",
              "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent",
              isActive ? "text-accent" : "text-text-2 hover:text-text-1",
            )
          }
        >
          <Icon size={20} aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
