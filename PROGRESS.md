# Ply64 progress

## Current phase

Phase 4: accounts and security. **Done.** Migrations are applied to the
hosted Supabase project, all RLS checks pass, and the full account flow
passes in Electron and in the web build.

## Phase status

| Phase | Name | Status |
| --- | --- | --- |
| 0 | Bootstrap | Done |
| 1 | Design system, app shell, Electron window | Done |
| 2 | Perfect board (local) | Done |
| 3 | Bots with Stockfish | Done |
| 4 | Accounts and security | Done |
| 5 | Profile and personalisation | Not started |
| 6 | Real online games | Not started |
| 7 | Rating and matchmaking | Not started |
| 8 | Friends and duels | Not started |
| 9 | Analysis, puzzles, Learn | Not started |
| 10 | Moderation, legal, polish | Not started |
| 11 | Release | Not started |

## Phase 4: what was done (code)

- Supabase client (`packages/app/src/services/supabase.ts`) reads
  `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` (anon or publishable)
  from the root `.env.local`; Vite uses `envDir: "../../"`. CSP now allows
  the exact Supabase origin (https + wss), `api.pwnedpasswords.com` and
  Cloudflare Turnstile. No wildcard host.
- Migrations: `supabase/migrations/20261220000001_profiles.sql`
  (`profiles`, username rules + reserved + profanity, `handle_new_user`
  trigger, under-18 chat rule, `public_profiles` view, RLS) and
  `20261220000002_security.sql` (`phone_numbers`, `login_events`,
  `trusted_devices`, `session_trust`, `mfa_checks`, `recovery_codes`,
  `recovery_attempts`; helpers `has_totp`, `is_elevated`, `fresh_mfa`;
  RPCs for login history, sessions, trusted devices, phone, recovery
  codes, profile update, password change, deletion request; RLS and
  grants). All tables have RLS; private tables have no direct write
  policies. `20261220000003_security_fixes.sql` fixes text/uuid casts on
  `auth.refresh_tokens.session_id` and grants full access to
  `service_role` for server-side scripts.
- Auth flows: sign-up (username, e-mail, password + strength meter +
  HIBP k-anonymity check, 13+ gate, optional birth date, terms, optional
  Turnstile), e-mail verification screen with resend, sign-in (Turnstile
  after 3 failures, Google OAuth PKCE), forgot/reset password, callback
  handler for `?code=`, hash tokens and `ply64://auth/callback`.
- Desktop deep links: Electron registers the `ply64` protocol and
  forwards `ply64://auth/callback` URLs from launch arguments and
  second instances to the renderer.
- 2FA: Supabase MFA (TOTP) enrollment with locally rendered QR + manual
  key, 6-digit confirm, 10 single-use recovery codes (SHA-256 hashes
  only, shown once, copy/download/print), global gate screen for aal1
  sessions, recovery-code redemption that resets 2FA state, trusted
  devices for 30 days, fresh 2FA checks (10 minutes) for security views
  and password/email/delete actions.
- Security settings: 2FA status, recovery codes remaining/regenerate,
  active sessions with per-session sign out and sign out everywhere,
  trusted devices with forget, recent sign-in history.
- Account settings: username/display name/birth date, e-mail change,
  password change through a security definer bcrypt RPC (revokes other
  sessions), sign out, account deletion request (14-day grace) and
  cancel. Privacy settings: optional phone field (hash + mask only,
  E.164 country picker, `NoopVerifier`), chat default toggle (locked
  off under 18), links to Terms and Privacy.
- Legal pages `/terms` and `/privacy` from editable text in
  `packages/app/src/content/legal.ts`. Profile page and sidebar show
  guest or signed-in state. Guest mode still works without an account.

## Phase 4: verification (hosted Supabase project)

- `npm run db:apply -- --write-service-key`: all three migrations applied,
  auth config set (Site URL `http://127.0.0.1:5173`, redirect URLs incl.
  `ply64://auth/callback`, minimum password 10, confirm-email on),
  secret key written to `.env.local` (not printed, not tracked).
- `npm run test:rls`: 28 of 28 checks pass (owner-only profile and phone
  rows, limited public view, username rules, phone hash only, login
  history isolation, no direct trusted-device/recovery-code access,
  recovery codes need AAL2 + TOTP, password RPC checks, session revoke
  isolation, cascade delete).
- Electron production build (CDP, `app://ply64/`): 26 of 26 checks pass.
  Covers e-mail link confirmation with a hashed token, profile trigger,
  account tab, sign out, password sign-in, TOTP enrollment with QR +
  manual key, 10 recovery codes stored as SHA-256 hashes, sign-in gate,
  trust this device (hash stored server-side, gate skipped next time),
  recovery-code sign-in that removes the TOTP factor, password change
  (old password rejected, new password accepted), login history with
  hashed IP only, cascade delete, zero page errors.
- Web build (`vite preview` + headless Edge, CDP): 9 of 9 checks pass.
  Covers e-mail link confirmation at the web callback URL, account tab,
  sign out, password sign-in, security tab, Terms and Privacy pages,
  zero page errors.
- Not verified live: real sign-up e-mail delivery through Supabase's
  built-in SMTP (the test hit its hourly send limit; the link flow was
  tested with an admin-generated token instead), Google OAuth (no
  Google credentials), Turnstile (no site key), real SMS verification
  (phone field stores hash + mask only), new-device e-mail alert (needs
  custom SMTP + Edge Function, not implemented).
- Validators in `@ply64/core/validators` (zod + libphonenumber-js):
  username, e-mail, password strength, birth date/age, phone, TOTP and
  recovery code formats. New unit tests cover validators, HIBP, callback
  URL parsing and user-agent labels: 66 tests pass in total.
- Scripts: `npm run db:apply` (applies migrations + auth settings via
  the Supabase Management API; `--write-service-key` stores the secret
  key in `.env.local` for tests) and `npm run test:rls` (creates two
  temporary users, checks isolation, deletes them).
- Verified locally: typecheck, lint, 66 unit tests, web build and
  Electron production build pass. 18 of 18 UI checks in Electron
  (production `app://` build): guest mode, sign-in/sign-up/forgot/terms/
  privacy pages, validation errors, strength meter, settings guest
  prompts, profile guest state, CSP origins, and a real sign-in call to
  Supabase returning "Wrong e-mail or password.".
- **Not done yet:** apply the two migrations and auth config to the
  hosted project; run `npm run test:rls`; run the full sign-up/2FA/sign-in
  flow on web and desktop. Google OAuth and Turnstile need dashboard
  credentials from the owner. The new-device e-mail alert needs custom
  SMTP (Brevo) and is not implemented yet.

## Phase 3: what was done

- Stockfish 19 Lite (single-threaded WASM: 28 KB JS + 1,845,971 B
  WASM) is vendored from the `stockfish` 19.0.2 npm package into
  `apps/web/public/engine/` with its GPL-3.0 license text. It loads only
  on demand, inside a Web Worker (`packages/app/src/engine/EngineClient.ts`):
  UCI handshake, command queue, `stop` cancellation, safety timeouts
  and MultiPV candidate collection. The multi-thread build is not shipped.
- `@ply64/core` adds UCI parsers (`uci.ts`), the bot roster (`bots.ts`
  types and level info, `botRoster.ts`: 20 original bots, 4 per level in
  five levels, with ratings, styles, taglines, engine settings and chat
  lines) and bot move logic
  (`botLogic.ts`: MultiPV mistake selection, random moves for beginners,
  human-like thinking delay, book willingness).
- Opening book: `packages/app/src/data/openingBook.json`, built by
  `scripts/build-opening-book.mjs` from the CC0 lichess-org/chess-openings
  data set (3,189 lines up to 12 plies, 133 KB raw / 16 KB gzip). It is
  fetched lazily and picks moves with style weights.
- `useBotGame` owns the game, clocks, engine worker, book lookup, bot
  turn scheduling and a local `ply64.practice` rating (separate from any
  online rating, Elo-style, stored in localStorage).
- UI: the Bots tab on the Play page lists the five levels and links to
  `#/game/bot`. Setup picks level, bot, colour, time control, time odds
  (even / you get double time / bot gets double time), takebacks, hints
  (off by default) and bot chat. The game screen shows original SVG
  avatars (`BotAvatar.tsx`, 20 drawn creatures), clocks, thinking
  indicator, chat line, hint arrow on the board, draw offers (the bot
  accepts when it is down material), resign, takeback, flip, new game
  and change bot.
- Engine policy by level: level 1 Skill Level 0-2 + depth 1-2 + 25-40%
  mistakes; level 2 UCI_LimitStrength + UCI_Elo 1320 (the engine minimum)
  + depth 3-5; level 3 UCI_Elo 1360-1600 + movetime 200-420 ms;
  level 4 UCI_Elo 1750-2200 + movetime 500-900 ms; level 5 full strength
  + movetime cap 800-1500 ms.
- Desktop production build now loads the app from `app://ply64/` (custom
  protocol in Electron) instead of `file://`, so the engine worker and
  WASM load under the strict CSP (D-023).
- CSP: `script-src 'self' 'wasm-unsafe-eval'` and `worker-src 'self'`;
  `'wasm-unsafe-eval'` is required to compile WebAssembly.
- Tests: 25 new unit tests (UCI parsing, roster rules per level, mistake
  and random selection, thinking time, opening book, practice rating);
  42 tests pass in total.
- Docs: DECISIONS D-022 to D-025; third-party licences (Stockfish.js
  19.0.2 GPL-3.0 with file hashes; chess-openings CC0); README routes.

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
| 3 | Initial JS (gzip) | 94.3 kB | `npm run build:web` (`index-*.js`); engine excluded, loaded on demand |
| 3 | Initial CSS (gzip) | 7.5 kB | `npm run build:web` |
| 3 | Bot route chunks (gzip) | 9.1 kB BotGamePage, 3.1 kB BotAvatar, 15.0 kB shared src chunk, 16.2 kB opening book JSON | `npm run build:web` |
| 3 | Engine download | 28.4 kB JS + 1,845,971 B WASM, only inside the worker on the first bot search (or hint) | File sizes in `apps/web/public/engine/` |
| 3 | Level difference probe | Mate-in-1 found: L1 52%, L2 92%, L3 96%, L4 96%, L5 100%. Average reply: 5, 13, 268, 730, 1228 ms | Node probe of the vendored Stockfish with each level's options, 5 mate positions x 5 rolls per level |
| 3 | Bot game checks in Electron (production, `app://`) | 27 of 27 checks: setup, 20 bots, play as White and Black, engine reply and hint arrow, takeback, resign, practice rating, chat on/off, takebacks off, level 5 reply, 0 page errors | CDP script against the production build |
| 3 | Bot game checks in web build (Edge headless, `vite preview`) | 8 of 8: CSP, no cross-origin isolation needed, engine worker and hint arrow, bot game, 0 page errors | CDP script against `vite preview` |
| 3 | Unit tests | 42 of 42 pass (was 17; +25 for UCI, bots, bot logic, opening book, practice rating) | `npm test` |
| 4 | Initial JS (gzip) | 159.5 kB | `npm run build:web` (`index-*.js`, 540.7 kB raw); includes the Supabase client loaded at start |
| 4 | Initial CSS (gzip) | 7.8 kB | `npm run build:web` |
| 4 | Auth page chunks (gzip) | 1.5 kB SignInPage, 1.5 kB SignUpPage, 14.8 kB SettingsPage (account + security + privacy panels), 0.3 kB MfaGateScreen | `npm run build:web` |
| 4 | Unit tests | 66 of 66 pass (was 42; +24 for validators, HIBP, callback URLs, device labels) | `npm test` |
| 4 | Auth UI smoke checks in Electron (production, `app://`) | 18 of 18: guest mode, auth pages, validation, strength meter, settings prompts, profile, CSP, Supabase sign-in error mapping, 0 page errors | CDP script against the production build |
| 4 | RLS tests and full account flow | Pending admin access to the hosted project | `npm run test:rls` (not run yet) |

Notes: the board frame-rate run used the dev PC, not the exact low-end
reference PC (D-021). Lighthouse is re-measured when a phase changes the
Home screen or the initial bundle in a visible way.

## Known bugs

None.

## Next step

1. Start Phase 5: profile and personalisation.
2. Optional dashboard values when the owner has them: Turnstile site +
   secret key, Google OAuth client, custom SMTP for reliable sign-up
   e-mails.

## Notes for the next phase

- The workspace stays in OneDrive. After any `npm install` or `npm ci`,
  run `npm run node_modules:relocate` (npm 12 replaces the junction with
  a real folder). If the Electron binary is missing, run
  `node node_modules/electron/install.js`.
- The first `npm run dev:web` after a cold cache can take about 17 s on
  the OneDrive path. Warm starts take under 1 s.
- Electron pauses `requestAnimationFrame` while the window is minimized
  or hidden; CDP-driven board checks need a visible window.
- The desktop production build is served from `app://ply64/` now, not
  `file://` (D-023). `isAllowedUrl` accepts only that origin in
  production.
- The engine files in `apps/web/public/engine/` are copied as-is from the
  `stockfish` 19.0.2 package (`package/bin/stockfish-19-lite-single.js`
  and `.wasm`). Do not edit them; the file must stay a classic script
  (not an ES module) because it is loaded as a Web Worker.
- Rebuild the opening book with `node scripts/build-opening-book.mjs`
  (downloads the CC0 TSVs from GitHub) or pass a local folder.
- Phase 4 needs a free Supabase project. The owner created project
  `xzwldacuvndbmveukebq`; `.env.local` holds the URL and publishable key
  (ignored by Git). `SUPABASE_SERVICE_ROLE_KEY` is also in `.env.local`
  for server-side scripts only. Keep the secret / service_role key out
  of the client and out of the repo.
- `supabase/migrations/20261220000001_profiles.sql` and
  `...00002_security.sql` are not idempotent (`create table` without
  `if not exists`); on an existing project apply only new migration
  files. A fresh project can run `npm run db:apply` once.
- `npm run db:apply` uses the Supabase Management API
  (`POST /v1/projects/{ref}/database/query`) with a personal access
  token from `.env.local` or `~/.supabase/access-token` (written by
  `npx supabase login` on Linux/macOS). On Windows the CLI keeps the
  token in Credential Manager (`Supabase CLI:supabase`), so pass
  `SUPABASE_ACCESS_TOKEN` in the environment. It also sets Site URL, redirect URLs
  (`127.0.0.1:5173/**`, `localhost:5173/**`, `127.0.0.1:4173/**`,
  `localhost:4173/**`, `ply64://auth/callback`), minimum password length
  10 and confirm-email on.
- Account bootstrap filter: `captureAuthCallbackFromUrl()` runs in
  `apps/web/src/main.tsx` before React renders; desktop deep links are
  pulled in `initAuth()` through `window.ply64.getInitialAuthCallback()`
  and pushed with `onAuthCallback`.
- Account RPC results are plain text codes (`ok`, `mfa_required`,
  `wrong_password`, ...) mapped in `services/authErrors.ts`.
