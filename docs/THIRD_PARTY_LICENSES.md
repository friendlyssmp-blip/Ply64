# Third-party licenses and credits

Ply64 is licensed under GPL-3.0-or-later. This file records every
third-party component and asset, with author, license and source URL.
Every entry is verified from the installed package or the project files
before it is added to the product.

## Components in use (verified 2026-12-20)

### Runtime dependencies

| Component | Version | Use | License | Source |
| --- | --- | --- | --- | --- |
| React | 19.3.1 | UI library | MIT | https://github.com/facebook/react |
| React DOM | 19.3.1 | DOM renderer | MIT | https://github.com/facebook/react |
| React Router DOM | 7.18.8 | Routing (HashRouter) | MIT | https://github.com/remix-run/react-router |
| Zustand | 5.1.0 | Theme and UI state stores | MIT | https://github.com/pmndrs/zustand |
| Lucide (`lucide-react`) | 1.94.0 | Icons (Eric Fennis) | ISC | https://github.com/lucide-icons/lucide |
| Inter (`@fontsource/inter`) | 5.3.2 | UI font, bundled locally (OFL-1.1, The Inter Project Authors) | OFL-1.1 | https://github.com/rsms/inter |
| Electron | 45.8.2 | Desktop shell | MIT | https://github.com/electron/electron |
| chess.js | 1.4.0 | Chess rules (client now, server later). Author Jeff Hlywa | BSD-2-Clause (verified from `node_modules/chess.js/LICENSE`) | https://github.com/jhlywa/chess.js |
| Stockfish.js Lite 19 (single-threaded WASM) | 19.0.2 | Chess engine for bots and hints. Vendored files: `apps/web/public/engine/stockfish-19-lite-single.js` (SHA-256 `2ecba87750dc4dbd47085c1975610980f0cedba87ebab2e47a91f43ba5c3404c`) and `stockfish-19-lite-single.wasm` (SHA-256 `ee4f115bdb2d32cadf96cada104a05b5ec257d7ad6f57582190b49bc71f096de`). License text shipped in `apps/web/public/engine/LICENSE-stockfish.txt` | GPL-3.0 (verified from the `stockfish` 19.0.2 package metadata and `Copying.txt`) | https://github.com/nmrugg/stockfish.js , https://github.com/official-stockfish/Stockfish |
| lichess-org/chess-openings | data set, master branch commit `48a8c0e733facfdc9a3723fe882e51ec28014074` | Opening book data, reduced by `scripts/build-opening-book.mjs` into `packages/app/src/data/openingBook.json` | CC0-1.0 (public domain dedication, verified from the repository README and GitHub license metadata) | https://github.com/lichess-org/chess-openings |
| Supabase JS client (`@supabase/supabase-js`, with `@supabase/auth-js`, `postgrest-js`, `realtime-js`, `storage-js`, `functions-js`) | 2.120.1 | Auth, REST and RPC client (browser and desktop) | MIT (verified from the package metadata) | https://github.com/supabase/supabase-js |
| Zod | 4.6.7 | Input validation for account forms | MIT (verified from the package metadata) | https://github.com/colinhacks/zod |
| libphonenumber-js | 1.13.19 | Phone number parsing, E.164 and country codes | MIT (verified from the package metadata) | https://github.com/catamphetamine/libphonenumber-js |
| qrcode | 1.5.4 | Renders the TOTP setup QR code locally | MIT (verified from the package metadata) | https://github.com/soldair/node-qrcode |
| Cloudflare Turnstile | hosted widget, loaded only when `VITE_TURNSTILE_SITE_KEY` is set | Bot protection on sign-up, reset and failed sign-in | Service terms (free tier) | https://developers.cloudflare.com/turnstile/ |
| Have I Been Pwned Pwned Passwords API | hosted API, k-anonymity range endpoint | Password breach check | API terms (free, no key) | https://haveibeenpwned.com/API/v3 |

### Build and development tools (not shipped in the product)

| Tool | Version | License | Source |
| --- | --- | --- | --- |
| Vite | 8.4.4 | MIT | https://github.com/vitejs/vite |
| @vitejs/plugin-react | 6.3.1 | MIT | https://github.com/vitejs/vite-plugin-react |
| Tailwind CSS | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss |
| @tailwindcss/vite | 4.3.5 | MIT | https://github.com/tailwindlabs/tailwindcss |
| esbuild | 0.28.2 | MIT | https://github.com/evanw/esbuild |
| TypeScript | 6.0.3 | Apache-2.0 | https://github.com/microsoft/TypeScript |
| ESLint | 10.17.0 | MIT | https://github.com/eslint/eslint |
| typescript-eslint | 8.76.0 | MIT | https://github.com/typescript-eslint/typescript-eslint |
| eslint-plugin-react-hooks | 7.1.1 | MIT | https://github.com/facebook/react |
| Vitest | 5.1.2 | MIT | https://github.com/vitest-dev/vitest |
| concurrently | 10.1.0 | MIT | https://github.com/open-cli-tools/concurrently |
| wait-on | 9.5.1 | MIT | https://github.com/jeffbski/wait-on |
| cross-env | 10.1.0 | MIT | https://github.com/kentcdodds/cross-env |
| globals | 17.15.0 | MIT | https://github.com/sindresorhus/globals |
| gitleaks | 8.30.1 | MIT | https://github.com/gitleaks/gitleaks |
| @types/qrcode | 1.5.6 | MIT | https://github.com/DefinitelyTyped/DefinitelyTyped |

## Components planned (verify at integration)

| Component | Use | License (to verify) | Source | Status |
| --- | --- | --- | --- | --- |
| Lichess puzzle database | Puzzles | CC0 | https://database.lichess.org/ | Planned, Phase 9. |
| electron-builder | Windows installer and portable build | MIT (verify) | https://github.com/electron-userland/electron-builder | Planned, Phase 11. |
| electron-updater | Auto-update | MIT (verify) | https://github.com/electron-userland/electron-builder | Planned, Phase 11. |

## Original assets

| Asset | Author | License | Where used |
| --- | --- | --- | --- |
| Ply64 logo mark (`packages/ui/src/components/Logo.tsx`) | Ply64 | GPL-3.0-or-later (part of the app) | Sidebar, title bar, error screen, favicon |
| Ply64 piece artwork (`packages/app/src/board/pieces.tsx`) | Ply64 | GPL-3.0-or-later (part of the app) | Board pieces in three styles (Classic, Bold, Flat) |
| Board sounds (`packages/app/src/board/sounds.ts`) | Ply64 | GPL-3.0-or-later (part of the app) | Synthesized with WebAudio; no audio files |
| Bot avatars (`packages/app/src/components/game/BotAvatar.tsx`) | Ply64 | GPL-3.0-or-later (part of the app) | 20 original SVG creatures for the bot roster |

## Assets to add later

Each piece set, board texture, sound and bot avatar must be listed here
with author, license and source URL before it is merged. Only content
with a verified free license (CC0, MIT, CC-BY with credit, or original
work made for Ply64) is allowed.

## Template for new entries

```
| Name | Author | License | Source URL | Where used |
| --- | --- | --- | --- | --- |
```
