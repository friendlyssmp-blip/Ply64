# Third-party licenses and credits

Ply64 is licensed under GPL-3.0-or-later. This file records every
third-party component and asset, with author, license and source URL.
Every entry must be verified before the component or asset is added to
the product.

## Components planned (licenses to verify at integration)

| Component | Use | License (per project docs) | Source | Status |
| --- | --- | --- | --- | --- |
| Stockfish (WASM build) | Chess engine for bots and analysis | GPL-3.0 | https://github.com/official-stockfish/Stockfish | Planned, Phase 3. Verify the exact build and its license file. |
| chess.js | Chess rules on client and server | BSD-2-Clause (verify) | https://github.com/jhlywa/chess.js | Planned, Phase 2. |
| React | UI library | MIT (verify) | https://github.com/facebook/react | Planned, Phase 1. |
| Electron | Desktop shell | MIT (verify) | https://github.com/electron/electron | Planned, Phase 1. |
| Supabase JS client | Backend client | MIT (verify) | https://github.com/supabase/supabase-js | Planned, Phase 4. |
| Lucide | Icons | ISC (verify) | https://github.com/lucide-icons/lucide | Planned, Phase 1. |
| Inter | UI font | SIL OFL 1.1 (verify) | https://github.com/rsms/inter | Planned, Phase 1. |
| Lichess puzzle database | Puzzles | CC0 | https://database.lichess.org/ | Planned, Phase 9. |
| lichess-org/chess-openings | Opening book data | CC0 | https://github.com/lichess-org/chess-openings | Planned, Phase 3. |

## Development tools (not shipped in the product)

| Tool | Use | License | Source |
| --- | --- | --- | --- |
| gitleaks 8.30.1 | Secret scanning in hooks and CI | MIT | https://github.com/gitleaks/gitleaks |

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
