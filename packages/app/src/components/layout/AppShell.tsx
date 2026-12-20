import { Suspense, useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { Logo, Skeleton } from "@ply64/ui";
import { PAGE_TITLES } from "../../routes";
import { en } from "../../strings/en";
import { BottomBar } from "./BottomBar";
import { Sidebar } from "./Sidebar";
import { TitleBar } from "./TitleBar";

function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <Skeleton className="h-10 w-56" />
      <Skeleton className="h-5 w-80 max-w-full" />
      <div className="grid gap-4 md:grid-cols-2">
        <Skeleton className="h-48" />
        <Skeleton className="h-48" />
      </div>
    </div>
  );
}

export function AppShell() {
  const location = useLocation();

  useEffect(() => {
    const pageTitle = PAGE_TITLES[location.pathname] ?? en.pages.notFound.title;
    document.title = `${pageTitle} - ${en.documentTitleSuffix}`;
  }, [location.pathname]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-bg-0 text-text-1">
      <button
        type="button"
        onClick={() => document.getElementById("main")?.focus()}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-[var(--radius)] focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-contrast"
      >
        {en.a11y.skipToContent}
      </button>

      <TitleBar />

      <div className="flex min-h-0 flex-1">
        <Sidebar />

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="flex h-14 shrink-0 items-center border-b border-border bg-bg-1 px-4 md:hidden">
            <Logo size={28} wordmark={en.appName} />
          </header>

          <main
            id="main"
            tabIndex={-1}
            aria-label={en.a11y.mainContent}
            className="min-h-0 flex-1 overflow-y-auto focus:outline-none"
          >
            <div className="mx-auto w-full max-w-[1200px] px-4 py-6 md:px-8 md:py-8">
              <Suspense fallback={<PageSkeleton />}>
                <Outlet />
              </Suspense>
            </div>
          </main>

          <BottomBar />
        </div>
      </div>
    </div>
  );
}
