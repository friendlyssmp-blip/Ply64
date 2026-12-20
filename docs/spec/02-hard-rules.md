# Section 2: HARD RULES (NEVER BREAK THESE)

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
