# Ply64

Ply64 is a free chess app for Windows and the web. It has a real Windows
desktop application and a browser (PWA) version built from one codebase.

Status: **Phase 0 (bootstrap) complete.** The app is built phase by phase.
See [PROGRESS.md](PROGRESS.md) for the current state and [SPEC.md](SPEC.md)
for the full specification.

## Goals

- **Smooth:** stable 60 fps and zero-lag piece dragging, even on old PCs.
- **Clear:** clean, dark, minimal menus with one primary action per screen.
- **Real competition:** real online games, fair ratings and fair matchmaking.
- **Secure:** verified accounts, two-factor authentication and row-level security.
- **Free:** no paid service and no credit card.

Guest mode: without an account you can play bots, solve puzzles and use
Learn. Online games, friends and the profile need an account.

## Planned stack (all free)

| Area | Technology |
| --- | --- |
| App | React, TypeScript, Vite, Tailwind CSS, Zustand |
| Chess rules | chess.js (client and server) |
| Engine | Stockfish compiled to WebAssembly in a Web Worker |
| Backend | Supabase Free (Postgres, Auth, RLS, Realtime, Edge Functions) |
| Desktop | Electron, electron-builder (NSIS), electron-updater |
| Web hosting | Netlify (free), configured in `netlify.toml` |
| Tests | Vitest and Playwright |
| Secret scanning | gitleaks and GitHub push protection |

## Repository layout

```
SPEC.md              Full specification (source of truth)
PROGRESS.md          What is done, what is next, known bugs
docs/spec/           Spec split into one file per section
docs/DECISIONS.md    Recorded engineering and product decisions
docs/SECURITY.md     Secret policy and repository security
docs/THIRD_PARTY_LICENSES.md  Third-party credits and licences
packages/core/       Pure TypeScript logic: rules, Glicko-2, validators
packages/ui/         Shared design tokens and React components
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
- npm 10 or newer
- Git for Windows
- gitleaks 8.x (required for commits)

## Getting started (PowerShell)

```powershell
git clone git@github.com:friendlyssmp-blip/Ply64.git
cd Ply64
npm run hooks:install
```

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
| `npm run hooks:install` | Point Git at `.githooks` (pre-commit secret scan) |
| `npm run secret:scan` | Scan the full Git history for secrets |
| `npm run secret:scan:staged` | Scan staged changes only |

App commands (`dev:web`, `dev:desktop`, `build:web`, `build:desktop`,
`dist:win`) are added in the phases that create the app.

## License

Ply64 is licensed under the GNU General Public License v3.0 or later.
See [LICENSE](LICENSE). This is required because the app ships Stockfish,
which is licensed under GPL-3.0.

Third-party credits: see [docs/THIRD_PARTY_LICENSES.md](docs/THIRD_PARTY_LICENSES.md).
