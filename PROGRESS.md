# Ply64 progress

## Current phase

Phase 0: bootstrap. **Complete.** Phase 1 has not started.

## Phase status

| Phase | Name | Status |
| --- | --- | --- |
| 0 | Bootstrap | Done |
| 1 | Design system, app shell, Electron window | Next |
| 2 | Perfect board (local) | Not started |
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

## Performance log

No rendering code exists yet. Numbers are recorded here for every phase
that touches rendering.

| Phase | Metric | Value | How measured |
| --- | --- | --- | --- |
| 0 | Not applicable | - | - |

## Known bugs

None.

## Next step

Phase 1: design system, app shell, shared components, routing, themes,
central English strings module and the Electron window.
