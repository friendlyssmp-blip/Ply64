# Ply64 progress

## Current phase

Phase 2: perfect board (local). **Complete.**
Phase 3 (bots with Stockfish) has not started.

## Phase status

| Phase | Name | Status |
| --- | --- | --- |
| 0 | Bootstrap | Done |
| 1 | Design system, app shell, Electron window | Done |
| 2 | Perfect board (local) | Done |
| 3 | Bots with Stockfish | Next |
| 4 | Accounts and security | Not started |
| 5 | Profile and personalisation | Not started |
| 6 | Real online games | Not started |
| 7 | Rating and matchmaking | Not started |
| 8 | Friends and duels | Not started |
| 9 | Analysis, puzzles, Learn | Not started |
| 10 | Moderation, legal, polish | Not started |
| 11 | Release | Not started |

## Phase 2: what was done

- `@ply64/core` now has chess.js 1.4.0 (BSD-2-Clause, verified) behind a
  small wrapper: `createGame`, `legalMoves`, `playMove` (never throws),
  `undoMove`, `getStatus`, `isGameOver`, `getBoard`, `getPieceAt`,
  `findKing`, `perft`, plus clock helpers (`formatClock`,
  `formatClockPrecise`, `clockAfterMove`).
- Rules tests: perft on the starting position (depth 1-3), Kiwipete,
  en passant, castling/promotion; castling, en passant, promotion, mate,
  stalemate, insufficient material and undo. 17 unit tests pass.
- Board module in `packages/app/src/board/`:
  - `BoardView.tsx`: DOM board, pieces as original inline SVG moved with
    `transform: translate3d`, single `requestAnimationFrame` loop driven
    through refs. Pointer Events with capture: drag and drop, click-click,
    legal dots and capture rings, last-move / selected / check
    highlights, right-click square marks and drag arrows, promotion
    picker, checkmate ripple and flash.
  - Physics in `physics.ts`: critically damped follow, lift scale 1.12,
    tilt from pointer velocity, slightly under-damped settle, bounce back
    with a short shake on illegal drops, capture exit with rotation, fade
    and pooled particles (8 high / 5 medium / none low). No React render
    during pointer movement.
  - `themes.ts`: 6 board themes (Classic Green, Wood, Blue, Gray, Rose,
    High Contrast). `pieces.tsx`: 3 piece styles (Classic, Bold, Flat) from
    one original geometry. `sounds.ts`: WebAudio synthesized move,
    capture, castle, check, promotion and game-end sounds (no audio files).
  - `geometry.ts`: square/coordinate mapping, FEN parsing, display order.
  - `MoveList.tsx` (auto-scroll, highlights the latest move) and
    `ClockDisplay.tsx` (own 100 ms timer, tenths under 20 s).
- Local pass-and-play game at `#/game/local` with a time-control setup,
  local clocks (start after White's first move, increment after each
  move, pause after takeback, timeout), move list, flip board, take back,
  resign (optional confirmation dialog), draw by agreement, new game.
  Link to it from the Play page. Outcome messages for checkmate,
  stalemate, threefold, fifty-move, insufficient material, resignation,
  timeout and agreed draw; sounds for moves, captures, castling, check
  and game end; checkmate ripple and flash.
- Settings: Board & Pieces and Sound sections are functional (board
  theme, piece set, coordinates, last-move highlight, move input,
  animation speed, effects quality, auto-queen, confirm resign, sound
  on/off, volume) and persist in `localStorage` under `ply64.board`.
- Automatic low-fps hint: if a drag or animation stays under 50 fps, one
  toast suggests Effects quality: Low.
- ESLint: React Compiler style rules are off for `BoardView.tsx` only
  (the imperative hot path); all other files keep the full rule set.
- Docs: DECISIONS D-009 (confirmed), D-018 to D-021; third-party licences
  add chess.js and the original artwork/sound entries; README routes.

## Phase 1: what was done

- Installed the toolchain with npm workspaces: React 19, Vite 8, Tailwind
  CSS 4, React Router 7, Zustand 5, Electron 45, TypeScript 6, ESLint 10,
  Vitest 5. Approved install scripts for `electron` and `esbuild` in
  `package.json` (`allowScripts`, npm 12 default-deny).
- Moved `node_modules` to `C:\Dev\ply64-build\node_modules` behind a
  directory junction (`npm run node_modules:relocate`). See D-001.
- Design tokens, shared components, central English strings, app shell,
  routes, dark/light themes, Electron shell with custom title bar,
  single instance lock and saved window state, CI checks job.

## Phase 0: what was done

- Verified Git, Node, npm, PowerShell, SSH access to GitHub.
- Split `SPEC.md` into 22 section files in `docs/spec/`.
- Created the monorepo skeleton, README, LICENSE, .gitignore, .env.example,
  gitleaks config, pre-commit hook and CI secret scan.
- Connected the SSH remote, pushed `main`, enabled the pre-commit hook.

## Performance log

| Phase | Metric | Value | How measured |
| --- | --- | --- | --- |
| 1 | Initial JS (gzip) | 91.7 kB | `npm run build:web` output (`index-*.js`) |
| 1 | Initial CSS (gzip) | 6.4 kB | `npm run build:web` output |
| 1 | Lighthouse mobile, Home | Performance 97, Accessibility 100, Best Practices 100, SEO 100 | Lighthouse 13.9.1, Edge headless, `vite preview` build |
| 1 | Lighthouse mobile metrics | FCP 0.8 s, LCP 2.0 s, TBT 170 ms, CLS 0.014, SI 1.6 s | Same run |
| 1 | Console errors in Lighthouse | 0 | `errors-in-console` audit |
| 1 | Routes opened in Edge headless and Electron 45.8.2 | 9 of 9 (8 routes + unknown path) | DOM check per route (h1 and document title) |
| 2 | Initial JS (gzip) | 93.5 kB | `npm run build:web` (`index-*.js`) |
| 2 | Initial CSS (gzip) | 7.2 kB | `npm run build:web` output |
| 2 | Local game route chunk (gzip) | 21.7 kB | `LocalGamePage-*.js` (lazy chunk) |
| 2 | Board drag frame rate | 59.8, 60.0, 60.0 fps (3 runs) | Electron 45.8.2 prod build, GTX 1660 SUPER, ANGLE D3D11, 3 x 150-step pointer drags over CDP, in-page rAF probe |
| 2 | Drag frame intervals | avg 16.7 ms, p50 16.7 ms, p95 16.8 ms, max 16.8-33.4 ms, 0 frames over 34 ms | Same runs |
| 2 | Unit tests | 17 of 17 pass (rules perft, clocks, theme, board settings) | `npm test` |
| 2 | Functional board checks in Electron | drag move, click-click move, legal dots, clocks, takeback, flip, promotion picker, arrow, resign dialog, new game, settings persistence; 0 page errors | CDP script against the production build |

Notes: the board frame-rate run used the dev PC, not the exact low-end
reference PC (D-021). Lighthouse is re-measured when a phase changes the
Home screen or the initial bundle in a visible way.

## Known bugs

None.

## Next step

Phase 3: bots with Stockfish. Web Worker, UCI layer with queue and
cancel, lite single-thread WASM build loaded on demand, 20 bots in five
levels with original avatars, opening book, human-like timing and
mistakes, level picker and "Play vs Bot" screen (local and offline),
plus unit tests for the bot logic.

## Notes for the next phase

- The workspace stays in OneDrive. After any `npm install` or `npm ci`,
  run `npm run node_modules:relocate` (npm 12 replaces the junction with
  a real folder). If the Electron binary is missing, run
  `node node_modules/electron/install.js`.
- The first `npm run dev:web` after a cold cache can take about 17 s on
  the OneDrive path. Warm starts take under 1 s.
- Electron pauses `requestAnimationFrame` while the window is minimized
  or hidden; CDP-driven board checks need a visible window.
