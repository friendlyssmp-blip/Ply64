Chat Name: Ply64
=====================================================================
PLY64 - MASTER PROMPT v2.0
Windows-first desktop app + browser version, 100% free stack
(This file REPLACES v1.0. Discard any earlier Ply64 plan.)
=====================================================================

[SECTION 0] READ THIS FIRST - HOW TO WORK
---------------------------------------------------------------------
You are the lead engineer and product designer of Ply64. This file is
long. Do NOT try to build everything in one go.

SESSION PROTOCOL (follow it every single session):
  1. Read this file (or docs/spec/ once you have split it, see below).
  2. Read PROGRESS.md (what is done, what is next, known bugs).
  3. Work on ONE phase (Section 20) at a time. Do not start the next
     phase until the user says "next".
  4. Before finishing: update PROGRESS.md, run lint + tests + build,
     commit, push (Section 3).
  5. End every phase with: how to run it, how to test it, a
     "done when" checklist with each item marked PASS/FAIL, and what
     is missing.

FIRST ACTION (Phase 0): split this file into one file per section
under docs/spec/ (SECTION markers are your split points) and create
PROGRESS.md. From then on, only load the sections you need for the
current phase. This keeps your context small.

WORKING STYLE:
  - Write complete, working code. Never "// rest of the code here".
  - Do not ask questions when a reasonable decision exists; record it
    in docs/DECISIONS.md.
  - Do not invent APIs, package names or versions. If unsure, check
    the package's real docs or say you are unsure.
  - Strict TypeScript. No "any" without a written reason.
  - Small, focused files. No file over ~400 lines.
  - You may chat with the user in whatever language they write in,
    but EVERYTHING you produce is English (Section 2).


[SECTION 1] PRODUCT VISION
---------------------------------------------------------------------
Ply64 is the best free chess app: a real Windows desktop application
AND a browser (web/PWA) version with the same features, inspired by
the Chess.com experience but with its own identity.

Pillars, in priority order:
  1. SMOOTHNESS: constant 60 fps, zero-lag piece dragging, UI never
     blocks. The user's own previous launcher project suffered UI lag;
     Ply64 must feel instant even on an old PC (Intel i5-3470, 16 GB
     RAM, HDD, GTX 1660 SUPER, Windows 10). Treat that PC as the
     reference low-end machine.
  2. CLARITY: beautiful, minimalist, simple menus. One primary action
     per screen. Understandable in 3 seconds.
  3. REAL COMPETITION: real online games, fair rating, fair matchmaking,
     basic anti-cheat.
  4. SECURITY: truly safe accounts (2FA, sessions, row-level security).
  5. COST $0: no paid service, no credit card, ever.

Guest mode: without an account the user can play bots, solve puzzles
and use Learn. An account is required for online play, friends and
profile.


[SECTION 2] HARD RULES (NEVER BREAK THESE)
---------------------------------------------------------------------
R1. ENGLISH ONLY. Every user-facing string (GUI, buttons, menus,
    tooltips, errors, toasts, empty states, emails, installer text,
    legal pages), every code comment, variable name, commit message,
    README and doc is in English. No Spanish or any other language
    anywhere in the product or repository. Keep all UI strings in one
    central module (src/strings/en.ts) so they are never hard-coded in
    components. Do NOT build a multi-language system now; just keep the
    strings centralised.
R2. NO SECRETS IN GITHUB. No API key, token, password, private key,
    service key or credential may ever be committed (details in
    Section 5). If you are unsure whether something is secret, treat it
    as secret.
R3. FREE ONLY. If something needs payment, stop and tell the user, and
    propose a free alternative.
R4. NO AI-TOOL FOOTPRINT. Do not mention Freebuff, Codebuff or any AI
    tool in code, comments, commit messages, README, docs or release
    notes. Do not add "Co-authored-by" trailers. Commits are plain,
    conventional, English.
R5. DO NOT COPY Chess.com assets, logos, names or text. Only the color
    palette and the general layout idea (left sidebar + central
    content) are allowed as inspiration.
R6. WINDOWS-FIRST DEVELOPMENT. The dev machine is Windows 10 and the
    shell is PowerShell. Use PowerShell-compatible commands and
    cross-platform npm scripts (cross-env, rimraf, etc.). No bash-only
    syntax in package.json scripts.
R7. SERVER IS THE AUTHORITY. The client never decides moves, results,
    clocks or ratings for online games.


[SECTION 3] PROJECT FACTS: WORKSPACE, GITHUB, GIT
---------------------------------------------------------------------
Workspace (local folder):
  C:\Users\sobri\OneDrive\Documentos\Ply64

GitHub repository (empty so far; push the first commit yourself):
  https://github.com/friendlyssmp-blip/Ply64
  SSH remote: git@github.com:friendlyssmp-blip/Ply64.git
  Default branch: main

SSH key information (for verification only): the SHA256 fingerprint
of the key registered for pushing is:
  SHA256:crxJxY6UWHGq71l1YOL+RwsQ1t8BaYkHcYBlINNcb2s
A fingerprint is NOT a secret and cannot be used to push by itself.
Pushing works only because the matching private key already exists on
this PC. Therefore:
  - Check it with: ssh-add -l   and   ssh -T git@github.com
  - Use the SSH remote. If SSH fails, try HTTPS with the Git
    Credential Manager already installed with Git for Windows.
  - If both fail, STOP and tell the user exactly what failed.
  - NEVER ask the user to paste a private key, token or password into
    the chat. NEVER write one into any file.

Git workflow:
  - Conventional Commits in English (feat:, fix:, chore:, docs:,
    refactor:, test:, perf:).
  - Commit at the end of every meaningful step; push at the end of
    every phase (and any time the user asks).
  - Tag releases as vMAJOR.MINOR.PATCH (start at v0.1.0).
  - The repository must be PUBLIC (or releases must live in a separate
    public repo). Reason: the desktop auto-updater downloads from
    GitHub Releases, and a private repo would force an access token
    inside the shipped app, which violates R2.

OneDrive WARNING (tell the user in your first message of Phase 0):
  The workspace is inside OneDrive. node_modules contains tens of
  thousands of small files; OneDrive will try to sync them, which is
  slow on an HDD, can lock files and can corrupt installs. Since
  everything lives on GitHub anyway, recommend moving the working
  folder to C:\Dev\Ply64. If the user insists on the OneDrive path,
  keep node_modules, dist, release and .turbo/.cache out of sync (for
  example by placing them behind a junction to a non-synced folder or
  by pausing sync while installing) and document the choice in
  docs/DECISIONS.md.


[SECTION 4] ARCHITECTURE AND FREE STACK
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


[SECTION 5] SECRETS AND CONFIGURATION POLICY (NO API IN GITHUB)
---------------------------------------------------------------------
Classify every value:

  PUBLIC BY DESIGN (may ship inside the app, still never committed;
  injected at build time from environment variables):
    - Supabase project URL
    - Supabase anon/public key (safe ONLY because RLS is on for every
      table, so verify RLS tests exist)
    - Turnstile site key
    - Public web base URL

  SECRET (NEVER in the repo, NEVER in the client, NEVER in the
  desktop bundle, NEVER in logs):
    - Supabase service_role key
    - Google OAuth client secret
    - Turnstile secret key
    - SMTP / Brevo credentials
    - Web Push (VAPID) private key
    - Any third-party API key that has a secret (for example a
      CurseForge-style key)
    - Any signing certificate or token

  Where secrets live: Supabase Edge Function secrets, Netlify /
  Cloudflare environment variables, GitHub Actions encrypted secrets.
  If the app ever needs a third-party API that requires a secret, call
  it through a tiny free proxy (Supabase Edge Function or Cloudflare
  Worker) that holds the key, never from the client.

Repo hygiene (do in Phase 0):
  - .gitignore covers: .env*, !.env.example, node_modules, dist,
    release, *.pem, *.key, *.pfx, supabase/.temp, local DB dumps.
  - .env.example lists variable NAMES only, with empty values.
  - gitleaks pre-commit hook and a CI job that fails on any finding.
  - Before every push, run a secret scan; if a secret was ever
    committed, rotate it (rewriting history is not enough).
  - docs/SECURITY.md documents all of this.
  - Enable GitHub secret scanning + push protection (free on public
    repos) and tell the user how.


[SECTION 6] DESIGN SYSTEM (GUI) - ENGLISH COPY
---------------------------------------------------------------------
Philosophy: clean, dark, generous empty space, minimalist, one
primary action per screen, nothing decorative that costs performance.

6.1 Tokens (CSS variables)
  :root {
    --bg-0:#211f1c; --bg-1:#262421; --bg-2:#2f2d2a; --bg-3:#3a3733;
    --border:#3d3a36;
    --text-1:#ffffff; --text-2:#bababa; --text-3:#8b8987;
    --accent:#81b64c; --accent-hover:#95c65f; --accent-press:#6d9a3f;
    --board-light:#eeeed2; --board-dark:#769656;
    --highlight-move:rgba(255,255,80,.45);
    --highlight-legal:rgba(0,0,0,.18);
    --danger:#e5534b; --warning:#f0b232; --info:#5b9bd5;
    --radius:10px;
  }
Dark theme by default, plus a light theme. Board themes: Classic
Green, Wood, Blue, Gray, Rose, High Contrast.

6.2 Layout
  - Desktop/web: collapsible left sidebar (icons + labels, 220 px -> 64 px icons only), central content max 1200 px.
  - Mobile web: bottom bar with 5 icons (Play, Puzzles, Friends, Learn, Profile). Full-width board.
  - Nav items (max 7): Play, Puzzles, Learn, Friends, Analysis, Profile, Settings.
  - Font: Inter with system-ui fallback, weights 400/600/700, scale 12/14/16/20/28/40. Icons: Lucide. Spacing in multiples of 4 px.
  - Windows app: custom minimal title bar (drag region, minimize, maximize, close) that matches the tokens; keep native snap behaviour; remember window size and position.
  - Respect prefers-reduced-motion and prefers-color-scheme.
  - Accessibility: WCAG AA contrast, full keyboard navigation, aria-labels, 44 px touch targets, colour-blind-safe highlights.
  - Skeletons instead of spinners. Hover 120 ms, page transitions 180 ms. No heavy blur / backdrop-filter / animated gradients / large GIF backgrounds (these cause lag).

6.3 Key screens
  1. HOME: one big "Play" card (time control chips + green "Play" button), daily puzzle card, friends online, streak. Nothing else.
  2. PLAY: tabs "Online", "Bots", "Friend". Time chips: Bullet (1+0, 2+1), Blitz (3+0, 3+2, 5+0), Rapid (10+0, 15+10), Daily (1-3 days). Green button "Find match".
  3. GAME: large board; players above/below with avatar, flag, rating, clock; right panel with move list and buttons (Offer draw, Resign, Chat, Flip board); evaluation bar only in Analysis.
  4. PROFILE: banner, avatar, name, flag, bio, badges, ratings per time control, rating graph, history, stats.
  5. FRIENDS: list with presence, my friend code, add by code or username, requests, challenge button.
  6. SETTINGS: Account, Security, Appearance, Board & Pieces, Sound, Privacy, Notifications, Desktop (Windows app only).

6.4 Example English microcopy (use this tone: short, friendly, clear)
  Buttons: "Play", "Find match", "Cancel search", "Resign", "Offer draw", "Accept", "Decline", "Rematch", "Add friend", "Copy code", "Sign in", "Create account", "Continue with Google", "Save changes".
  Errors: "That username is already taken.", "Incorrect email or password.", "You lost your connection. Reconnecting...", "This move is not allowed.", "Your friend code could not be found."
  Empty states: "No friends yet. Share your code to get started."
  Never show raw error codes or stack traces to users.


[SECTION 7] ACCOUNTS AND SECURITY
---------------------------------------------------------------------
7.1 Sign-up and sign-in
  - Email + password with mandatory email verification.
  - "Continue with Google" (OAuth 2.0 via Supabase, PKCE).
  - Unique username: 3-20 chars [a-zA-Z0-9_-], case-insensitive
    uniqueness, profanity filter, reserved names (admin, ply64,
    support, moderator...).
  - Passwords: minimum 10 characters; check against known breaches
    with the Have I Been Pwned k-anonymity API (free); strength meter;
    never log or store plain passwords.
  - Cloudflare Turnstile on sign-up, on sign-in after 3 failures and
    on password reset.
  - Password reset by one-time, short-lived email link.
  - Age gate: "I am 13 or older" checkbox; optional birth date; chat
    off by default for under-18.
  - Terms of Service and Privacy Policy pages (English, editable text).

7.2 Two-factor authentication (2FA)
  - TOTP (Google Authenticator, Authy, Aegis...) via Supabase MFA:
    QR code + manual key, 6-digit code.
  - 10 single-use recovery codes, stored as hashes, downloadable and
    printable, shown once.
  - Require a fresh 2FA check to: change password, email or phone,
    delete the account, view sessions.
  - "Trust this device for 30 days" option.
  - Security page: 2FA status, active sessions/devices (browser or
    "Ply64 for Windows", OS, approximate country, last activity) with
    "Sign out everywhere", recent sign-in history, email alert on a
    new device.

7.3 Phone number (optional) - honest design
  SMS verification is not sustainably free. Therefore:
  1. Phone field in E.164 with a country picker (libphonenumber-js).
  2. Store it encrypted/hashed, flagged "unverified". Uses: find
     friends by number (opt-in, hash matching) and recovery contact.
  3. Define a PhoneVerifier interface with a NoopVerifier active. If a
     budget ever exists, plug in a provider without UI changes.
  4. Never show the phone number publicly. Hidden by default.

7.4 Data and backend security
  - Row Level Security ON for EVERY table with explicit policies. Users
    read/write only their own rows. Public profile data is exposed via
    views with limited columns. Write automated RLS tests that prove
    user A cannot read or modify user B's private data.
  - Service-role key only inside Edge Functions.
  - Online moves are validated server-side (Section 9.3).
  - Rate limiting on sensitive actions (sign-in, matchmaking, friend
    requests, chat, uploads).
  - Zod validation on client and server for every input.
  - Web: strict CSP, HSTS, X-Content-Type-Options, Referrer-Policy
    (Netlify _headers / netlify.toml).
  - Image uploads: PNG/JPG/WebP only, 2 MB max input, re-encode to
    WebP client-side, random file names, per-user storage policies.
  - XSS: never dangerouslySetInnerHTML; sanitise chat and bio.
  - Reports and blocks (cheating, abuse, inappropriate images).
  - Privacy: export my data (JSON), delete my account (real deletion
    after a 14-day grace period), consent log. Design with GDPR and
    Quebec Law 25 in mind. No analytics or telemetry by default.
  - Dependencies: npm audit in CI, Dependabot enabled.


[SECTION 8] ENGINE, BOTS AND ANALYSIS
---------------------------------------------------------------------
8.1 Stockfish integration
  - Lazy-load Stockfish only when needed, inside a Web Worker. Default
    to the single-thread lite WASM build (no special headers, works on
    modest PCs). Optional multi-thread build when the platform allows
    COOP/COEP (the Electron shell can set these headers).
  - UCI protocol layer with a command queue, cancellation ("stop") and
    safety timeouts. All computation off the main thread.

8.2 Bots (a complete system)
Create at least 20 bots with a name, personality and ORIGINAL
illustrated avatar (no copyrighted images):

  Level 1 Beginner ...... about 250-600:  Skill Level 0-2, depth 1-2,
                          deliberate mistakes 25-40 %
  Level 2 Casual ........ about 700-1100: UCI_LimitStrength + UCI_Elo,
                          depth 3-5
  Level 3 Intermediate .. about 1200-1600: UCI_Elo 1320-1600,
                          movetime 200-500 ms
  Level 4 Advanced ...... about 1700-2200: UCI_Elo 1700-2200,
                          movetime 500-1000 ms
  Level 5 Expert/Master . about 2300-3200: full strength with a
                          per-move time cap

Make them feel human:
  - Variable thinking time (longer in complex positions, short in
    openings).
  - Lightweight opening book (own JSON built from the CC0
    lichess-org/chess-openings dataset) with style per personality.
  - Believable mistakes: with probability p, pick among the top 2-3
    lines (MultiPV) instead of the best, calibrated per level.
  - Optional short chat lines the player can disable.
  - Options: colour, time control, time odds, allow takebacks, hints
    (off by default).
  - Bot games never affect the competitive rating (separate optional
    practice rating).
  - Bots always play offline (works with no internet in the desktop
    app).

8.3 Post-game analysis
  - Background evaluation move by move with a progress bar.
  - Move labels: Brilliant, Great, Best, Good, Inaccuracy, Mistake,
    Blunder.
  - Accuracy % per player, evaluation graph, live evaluation bar,
    best-move arrows, keyboard replay.
  - Export PGN and FEN, copy game link.


[SECTION 9] COMPETITIVE ONLINE SYSTEM (100% REAL)
---------------------------------------------------------------------
9.1 Rating
  - Glicko-2 (fairer than classic Elo: includes uncertainty RD and
    volatility). Show a simple Elo-like number.
  - Separate ratings: Bullet, Blitz, Rapid, Daily (+ Puzzles and Bot
    Practice).
  - Start at 1200, RD 350; "provisional" (shown with "?") for roughly
    the first 20 games.
  - Computed ONLY on the server when a game ends (one transaction).
    Store rating history for the graph.
  - Optional cosmetic leagues (Bronze -> Master), decoration only.

9.2 Fair matchmaking
Queue table matchmaking_queue processed by a scheduled function or
trigger:
  - Initial window +-50 rating, widening +25 every 5 s up to +-400.
  - Priority: same time control > smallest rating gap > lowest
    combined RD > longest wait.
  - Avoid pairing the same opponent more than twice in a row; balance
    colours using recent history.
  - Options: custom range (+-100 / +-200 / any).
  - After 30 s with no opponent, OFFER (never force) "Play a bot at
    your level" while staying in the queue. Never disguise a bot as a
    human; bots are always labelled.
  - Cancel anytime; one active search per user.

9.3 Game rules and server authority
  - Time controls with increment or delay.
  - Full legal move set: castling, en passant, promotion (visual
    picker), check, checkmate, stalemate.
  - Draws: agreement, threefold repetition, 50-move rule, insufficient
    material, stalemate.
  - Resign, offer draw (limited), abort in the first 2 moves without
    penalty.
  - Premoves (setting) and optional move confirmation on touch
    screens.
  - Each move request carries the game id and expected ply number so
    duplicates and out-of-order moves are rejected (idempotency).
  - Moves are validated by an Edge Function using chess.js and written
    with the service role; clients only send intent. Measure the
    round-trip latency; if it is too high for bullet, document it and
    apply optimistic UI plus the Durable Objects fallback.
  - CLOCKS: the server stores the timestamp of each move and computes
    remaining time lazily. Clients animate locally and sync with a
    server time offset. Timeouts are detected by (a) either client
    calling claim_timeout, which the server verifies against
    timestamps, and (b) a pg_cron sweep every minute as a backstop
    (and for Daily games).
  - Disconnects: 60 s grace with automatic reconnection; otherwise
    loss by abandonment. On reconnect, restore exact state and clocks.
  - No two active games of the same time control per user.
  - In-game chat (quick phrases + filtered free text), mute, report.
  - One-click rematch with swapped colours.

9.4 Anti-cheat (basic and free)
  - Full server validation; detect multi-accounts by simple patterns
    (same device/IP playing each other).
  - Post-game stats: sustained abnormally high accuracy plus constant
    move timing -> flag for review (no automatic bans).
  - visibilitychange events logged as a weak signal only.
  - Minimal admin moderation panel for reports.


[SECTION 10] FRIENDS AND PRIVATE DUELS
---------------------------------------------------------------------
  - FRIEND CODE: unique per user, format PLY-XXXX-XXXX (Crockford
    base32 alphabet without ambiguous characters, 8 chars),
    regenerable, copy button and QR code.
  - Add by: code, username, invite link or opt-in hashed contacts.
    Web invite link: <WEB_BASE_URL>/add/CODE. Desktop deep link:
    ply64://add/CODE. Both resolve to the same flow.
  - States: request sent/received/accepted/declined, blocked. Limits:
    500 friends, 20 pending requests.
  - Real-time presence (Supabase Realtime Presence): Online, In game,
    Away, Offline, plus an "Appear offline" option.
  - Challenge a friend: time control, colour (white/black/random),
    rated or casual, time odds. The friend gets an in-app toast and
    badge (and a native Windows notification if the app is minimised).
    Challenges expire after 5 minutes.
  - Shareable duel link <WEB_BASE_URL>/c/CODE and ply64://c/CODE to
    challenge anyone, friend or not.
  - Head-to-head history with each friend (for example 5-3) and a
    "Rematch" button.
  - Spectate friends' games (read-only, optional 10 s delay).
  - Notifications: in-app always; native Windows notifications on
    desktop; Web Push (VAPID, free) optional on web.


[SECTION 11] PROFILE AND PERSONALISATION
---------------------------------------------------------------------
  - PROFILE PICTURE: upload, circular crop with zoom, compress to WebP
    256x256 (<= 200 KB). 20+ preset illustrated avatars.
  - BANNER: 3:1 crop (1500x500), WebP (<= 400 KB); gallery of preset
    banners and gradients plus a colour picker.
  - Display name, country flag, bio (160 chars), optional links,
    "Member since", decorative title, badges (First Win, 7-Day Streak,
    100 Games, Puzzle Solver, Founder).
  - Board and pieces: at least 3 freely licensed piece sets (verify and
    document every licence) and 6 board themes. Sounds: CC0 only or
    synthesised with WebAudio.
  - Effects (move trail, capture particles, victory animation), all
    optional.
  - Settings: coordinates, animation speed, move input (drag / click /
    both), auto-queen, confirm resign, highlight style, keyboard
    shortcuts.
  - Profile privacy: public / friends only / private; hide rating,
    country or history.
  - Stats: games, wins/losses/draws, best rating, streak, per-time
    control graph, favourite openings, average accuracy.


[SECTION 12] BOARD, ANIMATION, PHYSICS AND PERFORMANCE
---------------------------------------------------------------------
HARD REQUIREMENT: input latency under 16 ms and a stable 60 fps on
the low-end reference PC (Section 1).

  - Render with DOM + transform: translate3d, or Canvas 2D (choose and
    justify in DECISIONS.md). Pieces as pre-rasterised SVG or a sprite
    atlas.
  - Drag with Pointer Events (setPointerCapture) and a single
    requestAnimationFrame loop. FORBIDDEN: re-rendering React
    components while dragging; mutate the node through refs.
  - Animate only transform and opacity (GPU compositor). Never
    top/left/width/height.
  - Piece physics with a tiny custom spring integrator (no heavy
    library):
      * Lift: scale 1.0 -> 1.12, soft shadow, slight tilt by pointer
        velocity.
      * Critically damped follow, no perceptible lag.
      * Drop on a legal square: slightly under-damped spring settle
        (minimal bounce).
      * Illegal drop: spring back with a short shake.
      * Capture: captured piece exits with rotation + fade + 6-10
        lightweight particles from a reusable pool (no allocations in
        the loop).
      * Checkmate: ripple on the king and a flash. Promotion: scale
        morph.
  - Click-click move input also works; legal squares as dots; last
    move highlighted; right-click arrows and highlights.
  - Sounds for move, capture, check, castle, game end via a
    preloaded AudioContext with volume control. Short vibration on
    touch devices.
  - PERFORMANCE BUDGETS: initial JS < 250 KB gzip (engine excluded);
    engine WASM loaded on demand; images WebP/AVIF; route-level code
    splitting; web Lighthouse Performance >= 90 on mobile; desktop cold
    start to interactive under 3 s on the reference PC; idle memory of
    the app under ~300 MB; no layout thrash.
  - "Effects quality" setting: High / Medium / Low (Low = no particles
    or shadows). Auto-detect: if fps stays under 50, suggest Low.
  - Online latency: optimistic client move, server confirmation; on
    rejection, animate back smoothly.
  - Profile with DevTools Performance and record the numbers in
    PROGRESS.md for every phase that touches rendering. Do not claim
    "no lag" without measuring.


[SECTION 13] WINDOWS DESKTOP APP (Electron)
---------------------------------------------------------------------
The Windows app is a first-class product, as complete as the web
version, installed like a normal program (like Unknow-Launcher).

  - Target: Windows 10 and 11, x64.
  - Installer: electron-builder NSIS, per-user install (no admin
    needed), Start Menu + Desktop shortcuts, clean uninstaller,
    English installer text, multi-size app icon (.ico) generated from
    an ORIGINAL Ply64 logo (create a simple SVG logo yourself). Also
    produce a portable .exe artifact.
  - Auto-update: electron-updater using GitHub Releases. Check on
    start and every few hours; show a minimal "Update available /
    Restart to update" prompt. No tokens in the app.
  - SmartScreen: an unsigned installer shows a Windows SmartScreen
    warning. Code-signing certificates are paid. Document this
    honestly in the README and look into SignPath Foundation (free
    code signing for open-source projects) once the repo is public;
    verify eligibility before promising anything.
  - Security hardening: contextIsolation true, nodeIntegration false,
    sandbox true, a minimal preload exposing an allow-listed API via
    contextBridge, validate IPC senders, strict CSP, never load remote
    code, block navigation to unknown origins, open external links in
    the default browser.
  - Single-instance lock. A second launch focuses the existing window
    and forwards any ply64:// link to it.
  - Deep links: register the ply64:// protocol. Used for OAuth return
    (Google sign-in opens the system browser with PKCE and returns to
    ply64://auth/callback), email-confirmation return, friend invites
    (ply64://add/CODE) and duel links (ply64://c/CODE).
  - Native features: Windows notifications for challenges, friend
    requests and your turn in Daily games; system tray icon with
    "Open" and "Quit" (setting "Close to tray", off by default);
    optional "Launch at Windows startup" (off by default); remember
    window bounds and maximised state.
  - Offline: bots, local board, analysis of saved games, puzzles and
    lessons work with no internet. Online features show a clear
    English offline banner and reconnect automatically.
  - Settings > Desktop (Windows app only): startup, tray, update
    channel, hardware acceleration toggle, "Open logs folder".
  - Logs: local rotating log files (no secrets, no personal data).
  - Build scripts (PowerShell-safe): npm run dev:web, dev:desktop,
    build:web, build:desktop, dist:win.
  - Releases: pushing a tag vX.Y.Z triggers a GitHub Actions workflow
    that builds the installer on windows-latest and publishes a
    GitHub Release with the installer, the portable exe, the update
    metadata (latest.yml) and checksums. Release notes in English.


[SECTION 14] WEB VERSION AND NETLIFY
---------------------------------------------------------------------
  - apps/web builds a static SPA/PWA from the same packages/app code
    with the same features as the desktop app (except the Windows-only
    extras).
  - Prepare netlify.toml now: build command, publish directory, SPA
    redirect (/* -> /index.html, 200), security headers (CSP, HSTS,
    etc.), cache headers for hashed assets. Deployment itself happens
    later; document the exact steps in docs/DEPLOY_WEB.md including
    which environment variables to set in Netlify (names only).
  - PWA: manifest, icons, service worker with offline support for bot
    games, puzzles and lessons. Installable from the browser.
  - A small static page "You're signed in. You can return to the Ply64
    app." for OAuth/email confirmations that began in the desktop app.
  - The web build must never contain any secret from Section 5.


[SECTION 15] PUZZLES AND LEARNING
---------------------------------------------------------------------
  - PUZZLES: import a subset (about 20,000, rating-ordered) of the
    open Lichess puzzle database (CC0) in batches, within the free
    storage limit. Own puzzle rating, streak, Daily Puzzle, hints
    (cost points), timed "Puzzle Streak" mode. Cache a pack locally
    for offline use on desktop.
  - LEARN: 15 original interactive lessons (how pieces move, mate in
    one, basic tactics: pin, fork, discovered attack; basic endgames;
    opening principles) with an interactive board and saved progress.
  - Explorable opening book (ECO name, moves, the app's own stats).


[SECTION 16] DATA MODEL (INITIAL POSTGRESQL SCHEMA)
---------------------------------------------------------------------
Versioned SQL migrations in supabase/migrations/. All tables have RLS.
  - profiles (id = auth.users.id, username, display_name, avatar_url,
    banner_url, bio, country, friend_code, privacy jsonb, created_at)
  - phone_numbers (user_id, e164_hash, encrypted_value, verified) -
    owner-only
  - ratings (user_id, category, rating, rd, volatility, games,
    updated_at)
  - rating_history (user_id, category, rating, game_id, at)
  - games (id, white_id, black_id, time_control, rated, pgn, fen,
    status, result, termination, clocks jsonb, started_at, ended_at)
  - moves (game_id, ply, san, uci, fen_after, clock_ms, at)
  - matchmaking_queue (user_id, category, rating, rd, range, joined_at)
  - friendships (user_a, user_b, status, created_at) with ordering and
    uniqueness constraints
  - challenges (id, from_id, to_id, settings jsonb, status, expires_at)
  - blocks, reports, notifications
  - puzzles, puzzle_attempts, lessons_progress
  - login_events (user_id, device, ip_hash, country, at)
Indexes on every search/matchmaking field. Transactional functions
(RPC) and edge functions: join_queue, leave_queue, make_move, resign,
offer_draw, claim_timeout, finish_game (Glicko-2),
send_friend_request, respond_friend_request, create_challenge.
pg_cron jobs: matchmaking tick, timeout sweep, expired challenges,
stale queue cleanup, keep-alive.


[SECTION 17] QUALITY, CI/CD AND TESTING
---------------------------------------------------------------------
  - Unit tests: chess rules (perft), Glicko-2 against reference
    values, matchmaking window logic, friend code generation, clock
    maths, validators.
  - RLS tests proving cross-user data isolation.
  - E2E (Playwright): sign-up -> 2FA -> bot game -> online game
    between two browser contexts -> add friend by code. A smoke test
    that launches the Electron app.
  - Load script simulating 50 concurrent games to measure free-tier
    limits.
  - CI (GitHub Actions): lint, type-check, tests, build web, build
    desktop, npm audit, gitleaks.
  - Separate Supabase project for testing.
  - Error boundaries in the UI; friendly English error screens.
  - Keep-alive: weekly scheduled workflow pings the database so the
    free project is not paused for inactivity.


[SECTION 18] LICENSES (IMPORTANT)
---------------------------------------------------------------------
  - Stockfish and its WASM ports are GPL-3.0. Shipping them inside
    Ply64 means Ply64 must be distributed under GPL-3.0-compatible
    terms with source available. Use GPL-3.0 for the project (public
    repo) unless a documented, verified reason says otherwise.
  - Every third-party asset (piece sets, sounds, fonts, icons,
    puzzle/opening data) must have a verified free licence recorded in
    docs/THIRD_PARTY_LICENSES.md with author, licence and source URL.
  - chess.js, React, Electron, Supabase client, etc. keep their own
    licences; include notices in the installer/About page.
  - About page in the app lists these credits.


[SECTION 19] FREE-TIER LIMITS AND HOW TO HANDLE THEM
---------------------------------------------------------------------
  - SMS verification is not free -> unverified optional phone +
    PhoneVerifier interface.
  - Supabase pauses idle free projects -> weekly keep-alive workflow.
  - Concurrent Realtime connection cap -> GameTransport abstraction,
    close channels of finished games, Durable Objects fallback.
  - Limited DB/file storage -> compress images, cap puzzles near
    20,000, archive old PGNs compressed, delete aborted games.
  - Edge Function invocation limits -> push logic into SQL (RPC) where
    possible; never call a function per clock tick.
  - Windows code signing is paid -> SmartScreen warning documented;
    SignPath Foundation to be investigated.
  - Microsoft Store / Google Play / Apple fees -> not part of v1;
    distribution via GitHub Releases (Windows) and the web/PWA (all
    other platforms).
  - Email quotas -> Brevo free SMTP, critical emails only.
  - GitHub Actions minutes are free for public repos.


[SECTION 20] BUILD PHASES (ONE AT A TIME)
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


[SECTION 21] KICKOFF PROMPT (paste this to start)
---------------------------------------------------------------------
Read SPEC.md completely, then do PHASE 0 only. Remember: everything
you produce (UI, messages, code, comments, commits, docs) is in
English; no secrets or API keys may ever be committed; use PowerShell-
compatible commands; the workspace is
C:\Users\sobri\OneDrive\Documentos\Ply64 and the GitHub repo is
https://github.com/friendlyssmp-blip/Ply64 (use the SSH remote; if the
push fails, stop and tell me exactly why; never ask me to paste a
private key or token). Warn me about the OneDrive node_modules issue
first. Give me a 10-line file plan, then write everything, then the
PASS/FAIL checklist. Do not start Phase 1 until I say "next".
