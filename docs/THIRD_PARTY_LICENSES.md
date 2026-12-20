# Third-party licenses and credits

Ply64 is licensed under GPL-3.0-or-later. This file records every
third-party component and asset, with author, license and source URL.
Every entry is verified from the installed package or the project files
before it is added to the product.

## Components in use (verified 2026-12-19)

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

## Components planned (verify at integration)

| Component | Use | License (to verify) | Source | Status |
| --- | --- | --- | --- | --- |
| Stockfish (WASM build) | Chess engine for bots and analysis | GPL-3.0 | https://github.com/official-stockfish/Stockfish | Planned, Phase 3. Verify the exact build and its license file. |
| Supabase JS client | Backend client | MIT (verify) | https://github.com/supabase/supabase-js | Planned, Phase 4. |
| Lichess puzzle database | Puzzles | CC0 | https://database.lichess.org/ | Planned, Phase 9. |
| lichess-org/chess-openings | Opening book data | CC0 | https://github.com/lichess-org/chess-openings | Planned, Phase 3. |
| electron-builder | Windows installer and portable build | MIT (verify) | https://github.com/electron-userland/electron-builder | Planned, Phase 11. |
| electron-updater | Auto-update | MIT (verify) | https://github.com/electron-userland/electron-builder | Planned, Phase 11. |

## Original assets

| Asset | Author | License | Where used |
| --- | --- | --- | --- |
| Ply64 logo mark (`packages/ui/src/components/Logo.tsx`) | Ply64 | GPL-3.0-or-later (part of the app) | Sidebar, title bar, error screen, favicon |
| Ply64 piece artwork (`packages/app/src/board/pieces.tsx`) | Ply64 | GPL-3.0-or-later (part of the app) | Board pieces in three styles (Classic, Bold, Flat) |
| Board sounds (`packages/app/src/board/sounds.ts`) | Ply64 | GPL-3.0-or-later (part of the app) | Synthesized with WebAudio; no audio files |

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
