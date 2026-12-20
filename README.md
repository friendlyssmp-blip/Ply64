# Ply64

Ply64 is a free chess app for Windows and the web. It has a real Windows
desktop application and a browser (PWA) version built from one codebase.

Status: **Phase 3 (bots with Stockfish) complete.**
The app is built phase by phase. See [PROGRESS.md](PROGRESS.md) for the
current state and [SPEC.md](SPEC.md) for the full specification.

## Goals

- **Smooth:** stable 60 fps and zero-lag piece dragging, even on old PCs.
- **Clear:** clean, dark, minimal menus with one primary action per screen.
- **Real competition:** real online games, fair ratings and fair matchmaking.
- **Secure:** verified accounts, two-factor authentication and row-level security.
- **Free:** no paid service and no credit card.

Guest mode: without an account you can play bots, solve puzzles and use
Learn. Online games, friends and the profile need an account.

## Stack (all free)

| Area | Technology |
| --- | --- |
| App | React 19, TypeScript 6, Vite 8, Tailwind CSS 4, React Router 7, Zustand 5 |
| Chess rules | chess.js (client and server) - Phase 2 |
| Engine | Stockfish 19 Lite (single-threaded WASM) in a Web Worker - Phase 3 |
| Backend | Supabase Free (Postgres, Auth, RLS, Realtime, Edge Functions) - Phase 4 |
| Desktop | Electron 45, electron-builder (NSIS), electron-updater - builder in Phase 11 |
| Web hosting | Netlify (free), configured in Phase 11 |
| Tests | Vitest and Playwright |
| Secret scanning | gitleaks and GitHub push protection |

## Repository layout

```
SPEC.md              Full specification (source of truth)
PROGRESS.md          What is done, what is next, known bugs, performance log
docs/spec/           Spec split into one file per section
docs/DECISIONS.md    Recorded engineering and product decisions
docs/SECURITY.md     Secret policy and repository security
docs/THIRD_PARTY_LICENSES.md  Third-party credits and licences
packages/core/       Pure TypeScript logic: rules, Glicko-2, validators
packages/ui/         Design tokens and shared React components
packages/app/        The React application used by both targets
apps/web/            Vite entry for the browser and PWA build
apps/desktop/        Electron shell for the Windows app
supabase/            SQL migrations, edge functions and seed data
e2e/                 Playwright end-to-end tests
scripts/             Small development scripts
.githooks/           Git hooks (pre-commit secret scan)
```

## Requirements

- Windows 10 or 11 (development targets PowerShell; npm scripts are cross-platform)
- Node.js 22 or newer
- npm 10 or newer (npm 12 blocks dependency install scripts by default;
  this repo allows `electron` and `esbuild` in `package.json` -> `allowScripts`)
- Git for Windows
- gitleaks 8.x (required for commits)

## Getting started (PowerShell)

```powershell
git clone git@github.com:friendlyssmp-blip/Ply64.git
cd Ply64
npm run hooks:install
npm install
```

The workspace uses npm workspaces. `npm install` installs all packages
for `packages/*` and `apps/*` into the root `node_modules`.

### OneDrive note

If the repo lives inside OneDrive, keep `node_modules` out of sync. After
`npm install`, move it outside OneDrive and link it back with a junction:

```powershell
npm run node_modules:relocate
```

`npm install` replaces the junction with a real folder, so run the
command again after each install. The target defaults to
`C:\Dev\ply64-build\node_modules` and can be changed with the
`PLY64_NODE_MODULES_TARGET` environment variable. See D-001 in
[docs/DECISIONS.md](docs/DECISIONS.md).

Install gitleaks if you do not have it:

```powershell
winget install Gitleaks.Gitleaks
```

Run the secret scan at any time:

```powershell
npm run secret:scan
```

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev:web` | Start the web dev server at http://127.0.0.1:5173 |
| `npm run dev:desktop` | Start Vite and the Electron window together |
| `npm run build:web` | Production web build in `apps/web/dist` |
| `npm run build:desktop` | Web build plus Electron main/preload bundles |
| `npm run typecheck` | TypeScript check for web and desktop code |
| `npm run lint` | ESLint over the repo |
| `npm test` | Vitest unit tests |
| `npm run node_modules:relocate` | Move `node_modules` behind a junction (Windows, see OneDrive note) |
| `npm run hooks:install` | Point Git at `.githooks` (pre-commit secret scan) |
| `npm run secret:scan` | Scan the full Git history for secrets |
| `npm run secret:scan:staged` | Scan staged changes only |

Release commands (`dist:win`) arrive with the release phase.

### Desktop development

`npm run dev:desktop` starts the Vite dev server, waits for port 5173,
and opens Electron with `VITE_DEV_SERVER_URL`. Set `PLY64_DEVTOOLS=1` to
open detached DevTools in dev. The first dev start after a cold cache can
take about 17 seconds.

## Routes (through Phase 3)

| Route | Screen |
| --- | --- |
| `#/` | Home: Play card with time controls, daily puzzle, friends, streak |
| `#/play` | Play: Online / Bots / Friend tabs, time-control chips, links to the local game and bot games |
| `#/game/local` | Local game: pass-and-play board with clocks, move list, takebacks, flip, promotion picker, arrows |
| `#/game/bot` | Bot game: setup (20 bots in 5 levels, colour, time control, time odds, takebacks, hints, chat) and the game against the bot; works offline |
| `#/puzzles` | Puzzles: empty state, arrives with puzzles |
| `#/learn` | Learn: empty state, arrives with lessons |
| `#/friends` | Friends: empty state, arrives with friends and duels |
| `#/analysis` | Analysis: empty state, arrives with analysis |
| `#/profile` | Profile: guest state, arrives with accounts and profile |
| `#/settings` | Settings: Appearance (Dark/Light/System), Board & Pieces and Sound work; other sections are placeholders |
| `#/anything-else` | Not found |

The app uses hash routing so the same build works from `file://` in
Electron and from any web host (D-011). Everything is in English; all
strings live in `packages/app/src/strings/en.ts`.

## License

Ply64 is licensed under the GNU General Public License v3.0 or later.
See [LICENSE](LICENSE). This is required because the app ships Stockfish,
which is licensed under GPL-3.0.

Third-party credits: see [docs/THIRD_PARTY_LICENSES.md](docs/THIRD_PARTY_LICENSES.md).
