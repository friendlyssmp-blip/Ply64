# Section 5: SECRETS AND CONFIGURATION POLICY (NO API IN GITHUB)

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
