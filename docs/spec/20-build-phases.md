# Section 20: BUILD PHASES (ONE AT A TIME)

---------------------------------------------------------------------
For EVERY phase: (1) list files to create/modify, (2) write complete
code, (3) give run and test commands, (4) PASS/FAIL checklist,
(5) update PROGRESS.md, (6) commit and push. Every feature must work
in BOTH the browser (npm run dev:web) and the Electron window
(npm run dev:desktop).

PHASE 0 - BOOTSTRAP
  Verify Git, Node, PowerShell. Warn about OneDrive (Section 3). Split
  this spec into docs/spec/. Create the monorepo, README, LICENSE
  (GPL-3.0), .gitignore, .env.example, gitleaks hook, PROGRESS.md,
  DECISIONS.md. Connect the remote, make the first commit, push to
  main, verify on GitHub.
  DONE WHEN: repo is on GitHub, clean working tree, secret scan passes.

PHASE 1 - DESIGN SYSTEM, APP SHELL, ELECTRON WINDOW
  Tokens, Tailwind, shared components (Button, Card, Input, Avatar,
  Modal, Toast, Skeleton, Tabs, Chip), sidebar/bottom-bar layout,
  routing, dark/light themes, central English strings module,
  Electron shell with custom title bar, single instance, window state.
  DONE WHEN: all routes open in browser and Windows window, everything
  is English, Lighthouse >= 90 (web).

PHASE 2 - PERFECT BOARD (LOCAL)
  Section 12 board with chess.js: drag and drop, click-click, spring
  physics, highlights, promotion picker, sounds, board themes, piece
  sets, local clocks, move list, flip, local takebacks.
  DONE WHEN: measured 60 fps, no React re-renders during drag, rules
  tests pass.

PHASE 3 - BOTS WITH STOCKFISH
  Worker, UCI layer, 20 bots, opening book, human-like timing, level
  picker, "Play vs Bot" screen, works offline.
  DONE WHEN: levels feel clearly different and the UI never freezes.

PHASE 4 - ACCOUNTS AND SECURITY
  Supabase project + migrations + RLS, email and Google sign-in
  (desktop deep link flow too), email verification, Turnstile, reset,
  basic profile, TOTP 2FA + recovery codes, Security page with
  sessions, optional phone field (Section 7.3), guest mode.
  DONE WHEN: a user can sign up, enable 2FA, sign out and back in on
  web AND desktop; RLS tests prove isolation.

PHASE 5 - PROFILE AND PERSONALISATION
  Avatar and banner upload with crop and compression, presets, bio,
  country, privacy, badges, cloud-synced appearance/board/sound
  settings.
  DONE WHEN: profile looks great and updates in real time.

PHASE 6 - REAL ONLINE GAMES
  Games/moves tables, server-validated make_move, authoritative
  clocks, Realtime sync, reconnection, abandonment, draws, resign,
  abort, premoves, chat, rematch, timeouts (claim_timeout + pg_cron).
  DONE WHEN: two clients play a full game with synced clocks and a
  disconnect/reconnect restores the exact state.

PHASE 7 - RATING AND MATCHMAKING
  Server-side Glicko-2, per-time-control ratings, widening-window
  queue, colour balance, anti-repeat, rating history graph, rating
  change on the game-over screen.
  DONE WHEN: a simulation with 20 users yields sensible pairings and
  converging ratings.

PHASE 8 - FRIENDS AND DUELS
  Friend code + QR, requests, presence, challenges, duel links and
  deep links, head-to-head history, spectating, notifications
  (including native Windows ones).
  DONE WHEN: two accounts add each other by code and start a duel in
  under 30 seconds.

PHASE 9 - ANALYSIS, PUZZLES, LEARN
  Post-game analysis, puzzle import and rating, streaks, Daily Puzzle,
  15 lessons, opening explorer, offline puzzle pack.

PHASE 10 - MODERATION, LEGAL, POLISH
  Reports, blocks, admin panel, data export/deletion, Terms/Privacy,
  About + licences page, error screens, accessibility pass,
  performance pass with recorded numbers.

PHASE 11 - RELEASE
  electron-builder NSIS + portable, electron-updater, release
  workflow on tag push, netlify.toml and docs/DEPLOY_WEB.md, keep-alive
  workflow, README with screenshots and install steps, v1.0.0 tag.
  DONE WHEN: a clean Windows PC can install from the GitHub Release,
  sign in, play online, and receive an auto-update; the web build
  passes Lighthouse and contains no secrets.
