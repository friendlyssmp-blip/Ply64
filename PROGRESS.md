# Ply64 progress

## Current phase

Phase 1: design system, app shell, Electron window. **Complete.**
Phase 2 (perfect board) has not started.

## Phase status

| Phase | Name | Status |
| --- | --- | --- |
| 0 | Bootstrap | Done |
| 1 | Design system, app shell, Electron window | Done |
| 2 | Perfect board (local) | Next |
| 3 | Bots with Stockfish | Not started |
| 4 | Accounts and security | Not started |
| 5 | Profile and personalisation | Not started |
| 6 | Real online games | Not started |
| 7 | Rating and matchmaking | Not started |
| 8 | Friends and duels | Not started |
| 9 | Analysis, puzzles, Learn | Not started |
| 10 | Moderation, legal, polish | Not started |
| 11 | Release | Not started |

## Phase 0: what was done

- Checked Git (2.56.1), Node (26.15.0), npm (12.2.3) and PowerShell (5.1).
- Verified SSH access to `git@github.com:friendlyssmp-blip/Ply64.git` with
  the registered key (fingerprint `SHA256:crxJxY6UWHGq71l1YOL+RwsQ1t8BaYkHcYBlINNcb2s`).
- Split `SPEC.md` into 22 section files in `docs/spec/`.
- Created the monorepo skeleton: `packages/core`, `packages/ui`,
  `packages/app`, `apps/web`, `apps/desktop`, `supabase`, `e2e`.
- Added `README.md`, `LICENSE` (GPL-3.0), `.gitignore`, `.gitattributes`,
  `.editorconfig`, `.env.example` (names only).
- Added gitleaks configuration, pre-commit hook and CI workflow.
- Added `docs/DECISIONS.md`, `docs/SECURITY.md`, `docs/THIRD_PARTY_LICENSES.md`.
- Connected the SSH remote, pushed `main`, enabled the pre-commit hook.

## Phase 1: what was done

- Installed the toolchain with npm workspaces: React 19, Vite 8, Tailwind
  CSS 4, React Router 7, Zustand 5, Electron 45, TypeScript 6, ESLint 10,
  Vitest 5. Approved install scripts for `electron` and `esbuild` in
  `package.json` (`allowScripts`, npm 12 default-deny).
- Moved `node_modules` to `C:\Dev\ply64-build\node_modules` behind a
  directory junction (`npm run node_modules:relocate`). See D-001.
- Design tokens in `packages/ui/src/styles/tokens.css`: dark (default) and
  light themes, accents, danger/warning/info, board colours, radii,
  sidebar and title-bar sizes, motion durations.
- Shared components in `packages/ui/src/components`: Button, Card, Input,
  Avatar, Modal, Toast (provider and hook), Skeleton, Tabs, Chip,
  EmptyState, Logo. All labels come from props or the strings module.
- Central English strings in `packages/app/src/strings/en.ts`. Every
  visible text and aria-label comes from this file.
- App shell: 36 px custom title bar (desktop only), 220/64 px sidebar
  with collapse toggle, mobile header and 5-item bottom bar, skip link,
  scrollable main area (max width 1200 px), toast viewport.
- Routes (HashRouter, lazy page chunks): `/` Home, `/play`, `/puzzles`,
  `/learn`, `/friends`, `/analysis`, `/profile`, `/settings`, 404.
  Play has tabs Online/Bots/Friend and time-control chips. Settings has
  sections; Appearance works (Dark/Light/System, stored in localStorage),
  Desktop shows app and Electron versions. Other sections state clearly
  what arrives in a later phase.
- Error boundary with a reload button; document title per route.
- Electron shell (`apps/desktop`): frameless window with custom title bar
  controls, single instance lock, window size/position/maximised state
  saved in `%APPDATA%\Ply64\window-state.json` and checked against
  connected displays, context isolation, sandbox, no node integration,
  IPC sender checks, blocked navigation and new windows, external http(s)
  links open in the default browser.
- Web entry (`apps/web`): Vite config with relative base, Inter font
  bundled locally, production-only CSP meta tag, SVG favicon, robots.txt.
- CI: new `checks` job runs lint, type-check, unit tests (4 tests for
  theme logic) and the web build. `secret-scan` job unchanged.
- Docs: README commands and layout, DECISIONS D-001 and D-011..D-017,
  THIRD_PARTY_LICENSES verified against installed packages.

## Performance log

| Phase | Metric | Value | How measured |
| --- | --- | --- | --- |
| 1 | Initial JS (gzip) | 91.7 kB | `npm run build:web` output (`index-*.js`) |
| 1 | Initial CSS (gzip) | 6.4 kB | `npm run build:web` output |
| 1 | Lighthouse mobile, Home | Performance 97, Accessibility 100, Best Practices 100, SEO 100 | Lighthouse 13.9.1, Edge headless, `vite preview` build |
| 1 | Lighthouse mobile metrics | FCP 0.8 s, LCP 2.0 s, TBT 170 ms, CLS 0.014, SI 1.6 s | Same run |
| 1 | Console errors in Lighthouse | 0 | `errors-in-console` audit |
| 1 | Routes opened in Edge headless and Electron 45.8.2 | 9 of 9 (8 routes + unknown path) | DOM check per route (h1 and document title) |

Per-route Lighthouse scores and board frame rates are measured in the
phases that add those screens and rendering work.

## Known bugs

None.

## Next step

Phase 2: perfect board (local) - Section 12 board with chess.js, drag
and drop, click-click, highlights, promotion picker, sounds, board
themes, piece sets, local clocks, move list, flip, takebacks. Measure
60 fps on the reference PC and record the numbers above.

## Notes for the next phase

- The workspace stays in OneDrive. After any `npm install` or `npm ci`,
  run `npm run node_modules:relocate` (npm 12 replaces the junction with
  a real folder). If the Electron binary is missing, run
  `node node_modules/electron/install.js`.
- The first `npm run dev:web` after a cold cache can take about 17 s on
  the OneDrive path. Warm starts take under 1 s.
