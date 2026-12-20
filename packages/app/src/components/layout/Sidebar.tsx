import { NavLink, Link } from "react-router-dom";
import {
  BarChart3,
  GraduationCap,
  PanelLeftClose,
  PanelLeftOpen,
  Play,
  Puzzle,
  Settings,
  UserRound,
  Users,
} from "lucide-react";
import { Avatar, cn, Logo } from "@ply64/ui";
import { en } from "../../strings/en";
import { useAuthStore } from "../../stores/authStore";
import { useUiStore } from "../../stores/uiStore";

const NAV_ITEMS = [
  { to: "/play", label: en.nav.play, icon: Play },
  { to: "/puzzles", label: en.nav.puzzles, icon: Puzzle },
  { to: "/learn", label: en.nav.learn, icon: GraduationCap },
  { to: "/friends", label: en.nav.friends, icon: Users },
  { to: "/analysis", label: en.nav.analysis, icon: BarChart3 },
  { to: "/profile", label: en.nav.profile, icon: UserRound },
  { to: "/settings", label: en.nav.settings, icon: Settings },
] as const;

function AccountLink({ collapsed }: { collapsed: boolean }) {
  const status = useAuthStore((state) => state.status);
  const profile = useAuthStore((state) => state.profile);

  if (status === "loading" || status === "unconfigured") return null;
  const signedIn = status === "signed_in" && profile !== null;
  const label = signedIn ? profile.username : en.auth.signIn.title;

  return (
    <div className="border-t border-border p-3">
      <Link
        to={signedIn ? "/profile" : "/auth/sign-in"}
        title={collapsed ? label : undefined}
        className={cn(
          "flex min-h-11 items-center gap-3 rounded-[var(--radius)] px-3 text-sm font-semibold text-text-2 transition-colors duration-[var(--duration-fast)] hover:bg-bg-2 hover:text-text-1",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          collapsed && "justify-center px-0",
        )}
      >
        {signedIn ? (
          <Avatar name={profile.display_name || profile.username} size="sm" />
        ) : (
          <UserRound size={20} aria-hidden="true" className="shrink-0" />
        )}
        <span className={cn("truncate", collapsed && "sr-only")}>{label}</span>
      </Link>
    </div>
  );
}

/** Desktop and web sidebar. Collapses from 220 px to 64 px (icons only). */
export function Sidebar() {
  const collapsed = useUiStore((state) => state.sidebarCollapsed);
  const toggleSidebar = useUiStore((state) => state.toggleSidebar);

  return (
    <aside
      aria-label={en.nav.label}
      className={cn(
        "hidden shrink-0 flex-col border-r border-border bg-bg-1 transition-[width] duration-[var(--duration-page)] md:flex",
        collapsed ? "w-[64px]" : "w-[220px]",
      )}
    >
      <div className={cn("flex h-16 items-center px-4", collapsed && "justify-center px-0")}>
        <Link
          to="/"
          aria-label={en.nav.home}
          className="inline-flex items-center gap-2 rounded-[var(--radius)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        >
          <Logo size={30} />
          {collapsed ? null : (
            <span className="text-lg font-bold tracking-tight">{en.appName}</span>
          )}
        </Link>
      </div>

      <nav aria-label={en.nav.label} className="flex flex-1 flex-col gap-1 px-3 py-2">
        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              cn(
                "group flex min-h-11 items-center gap-3 rounded-[var(--radius)] px-3 text-sm font-semibold transition-colors duration-[var(--duration-fast)]",
                "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                collapsed && "justify-center px-0",
                isActive
                  ? "bg-bg-2 text-text-1"
                  : "text-text-2 hover:bg-bg-2 hover:text-text-1",
              )
            }
          >
            <Icon
              size={20}
              aria-hidden="true"
              className="shrink-0 group-aria-[current=page]:text-accent"
            />
            <span className={cn(collapsed && "sr-only")}>{label}</span>
          </NavLink>
        ))}
      </nav>

      <AccountLink collapsed={collapsed} />

      <div className="border-t border-border p-3">
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={collapsed ? en.nav.expandSidebar : en.nav.collapseSidebar}
          title={collapsed ? en.nav.expandSidebar : en.nav.collapseSidebar}
          className={cn(
            "flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-[var(--radius)] px-3 text-sm font-semibold text-text-2 transition-colors duration-[var(--duration-fast)] hover:bg-bg-2 hover:text-text-1",
            "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
            collapsed && "justify-center px-0",
          )}
        >
          {collapsed ? (
            <PanelLeftOpen size={20} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={20} aria-hidden="true" />
          )}
          {collapsed ? null : <span>{en.nav.collapseSidebar}</span>}
        </button>
      </div>
    </aside>
  );
}
