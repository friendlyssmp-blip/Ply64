# Section 4: ARCHITECTURE AND FREE STACK

---------------------------------------------------------------------
Monorepo (npm or pnpm workspaces):

  ply64/
    SPEC.md, PROGRESS.md, README.md, LICENSE, .env.example
    docs/ (spec/, DECISIONS.md, SECURITY.md, THIRD_PARTY_LICENSES.md)
    packages/
      core/      pure TypeScript: chess rules wrapper, Glicko-2,
                 matchmaking math, friend codes, bot logic, validators
                 (Zod), shared types. No DOM, fully unit-tested.
      ui/        design tokens + React components (shared)
      app/       the whole React application (routes, features, board,
                 stores). This is the ONE codebase both targets use.
    apps/
      web/       thin Vite entry that mounts packages/app (browser/PWA,
                 deployable to Netlify)
      desktop/   Electron shell that loads the same app (Windows .exe)
    supabase/    migrations, edge functions, seed (no secrets)
    e2e/         Playwright tests
    .github/     workflows (CI, release)

Platform parity: every feature works in BOTH the browser and the
Windows app because they run the same code. Platform differences live
only behind small interfaces in packages/app/src/platform/:
  - AuthRedirect (browser redirect vs desktop deep link)
  - Notifier (Web Push / in-app vs native Windows notifications)
  - Updater (none on web vs electron-updater on desktop)
  - Storage (browser storage vs electron-store)
  - Links (open in new tab vs shell.openExternal)

Stack (all free):
  UI .............. React + TypeScript + Vite
  Styling ......... Tailwind CSS + CSS variables (design tokens)
  State ........... Zustand; the board drag loop uses refs, not state
  Chess rules ..... chess.js (client AND server)
  Engine .......... Stockfish compiled to WASM, in a Web Worker,
                    single-thread "lite" build by default
  Backend ......... Supabase Free: Postgres + RLS, Auth (email +
                    Google), MFA (TOTP), Realtime, Storage, Edge
                    Functions, pg_cron
  Desktop ......... Electron (latest stable; verify) + electron-builder
                    (NSIS installer) + electron-updater (GitHub
                    Releases)
  Web hosting ..... Netlify (free) - configure netlify.toml now,
                    deploy later. Cloudflare Pages is an equivalent
                    fallback.
  Bot protection .. Cloudflare Turnstile (free)
  Emails .......... Supabase default SMTP for dev; Brevo free SMTP
                    (about 300/day) for production
  CI/CD ........... GitHub Actions (windows-latest runner for builds)
  Tests ........... Vitest + Playwright
  Secret scanning . gitleaks (pre-commit + CI) and GitHub push
                    protection

Why Electron and not Tauri: one Chromium everywhere means identical
rendering and engine behaviour on the web and desktop, no Rust
toolchain on the user's old PC, and simpler tooling. If the existing
Unknow-Launcher repo (github.com/friendlyssmp-blip/Unknow-Launcher)
uses a different desktop stack, inspect it and reuse its installer,
update and window patterns where sensible; record the decision.

Always verify current free-tier limits of Supabase, Netlify and others
before relying on them; they change.

Backend replaceability: keep Supabase behind interfaces in
packages/app/src/services/ (AuthService, GameTransport, ProfileService
...). A Cloudflare Workers + Durable Objects implementation of
GameTransport is the planned fallback if Supabase Realtime limits are
hit.
