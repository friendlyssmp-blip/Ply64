# Ply64 security and secrets policy

This document explains which values are secret, where they may live and
how the repository is kept clean.

## 1. Value classification

### Public by design

These values ship inside the client. They are still injected at build
time from environment variables and are **never committed**.

- `VITE_SUPABASE_URL` - Supabase project URL
- `VITE_SUPABASE_ANON_KEY` - Supabase anon key. Safe only because row
  level security (RLS) is on for every table. RLS tests must prove it.
- `VITE_TURNSTILE_SITE_KEY` - Cloudflare Turnstile site key
- `VITE_WEB_BASE_URL` - public web base URL

### Secret

These values must **never** be in the repository, the client, the
desktop bundle or the logs.

- `SUPABASE_SERVICE_ROLE_KEY`
- `GOOGLE_OAUTH_CLIENT_SECRET`
- `TURNSTILE_SECRET_KEY`
- `BREVO_SMTP_HOST`, `BREVO_SMTP_PORT`, `BREVO_SMTP_USER`,
  `BREVO_SMTP_PASSWORD`
- `VAPID_PRIVATE_KEY`
- Any third-party API key that has a secret
- Signing certificates, tokens and private keys

### Where secrets live

- Supabase Edge Function secrets (server side only)
- Netlify or Cloudflare environment variables
- GitHub Actions encrypted secrets
- The local `.env.local` file at the repository root (ignored by Git)
- Supabase dashboard settings (Turnstile secret under Attack Protection,
  Google OAuth client secret under Providers)

Phase 4 notes:

- `VITE_SUPABASE_ANON_KEY` accepts the anon public key or the new
  publishable key (`sb_publishable_...`). Both are public by design.
- The service/secret key may sit in `.env.local` as
  `SUPABASE_SERVICE_ROLE_KEY` for local admin scripts and RLS tests only.
  It must never be exposed in the app, a `VITE_` variable or Git.
- `SUPABASE_ACCESS_TOKEN` (personal access token for the Supabase
  dashboard API) also stays in `.env.local` or in the CLI login store.
- `TURNSTILE_SECRET_KEY` and `GOOGLE_OAUTH_CLIENT_SECRET` go into the
  Supabase dashboard, not into the app build.

If the app needs a third-party API that requires a secret, call it
through a small free proxy (Supabase Edge Function or Cloudflare Worker).
Never call it from the client.

## 2. Repository hygiene

- `.gitignore` blocks `.env*` (except `.env.example`), `node_modules`,
  `dist`, `release`, `*.pem`, `*.key`, `*.pfx`, `supabase/.temp` and
  local database dumps.
- `.env.example` lists variable names only, with empty values.
- `.githooks/pre-commit` runs gitleaks on staged changes and blocks the
  commit if gitleaks is missing or finds a secret.
- `.gitleaks.toml` uses the default gitleaks rule set.
- CI runs the gitleaks action on every push and pull request.
- If a secret is ever committed: treat it as leaked and rotate it. A
  rewritten history does not undo the leak.

## 3. Local setup (PowerShell)

```powershell
winget install Gitleaks.Gitleaks
npm run hooks:install
npm run secret:scan
```

The pre-commit hook needs `gitleaks` on `PATH`.

## 4. GitHub settings (do once, by the repository owner)

The repository must be public. These features are free on public repos.

1. Open `https://github.com/friendlyssmp-blip/Ply64/settings/security_analysis`.
2. Under **Secret scanning**, click **Enable**.
3. Under **Push protection**, click **Enable**. This blocks pushes that
   contain a detected secret.
4. Under **Dependabot**, enable **Dependabot alerts** and
   **Dependabot security updates**.
5. Optional: enable **Private vulnerability reporting** so researchers
   can report issues privately.

Screens may move over time. The page is always under
**Settings > Code security and analysis**.

## 5. Application security rules

These rules apply to all later phases:

- RLS is on for every table. Users read and write only their own rows.
  Public data comes from views with limited columns.
- The service role key is used only inside Edge Functions.
- The server validates every online move. The client sends intent only.
- Zod validation runs on the client and the server for every input.
- Rate limiting applies to sign-in, matchmaking, friend requests, chat
  and uploads.
- Web headers: strict CSP, HSTS, `X-Content-Type-Options`,
  `Referrer-Policy`.
- No `dangerouslySetInnerHTML`. Sanitise chat and bio text.
- Image uploads: PNG, JPG or WebP only, 2 MB max input, re-encoded to
  WebP on the client, random file names, per-user storage policies.
- `npm audit` runs in CI. Dependabot stays enabled.
- No analytics or telemetry by default.

## 6. Never do this

- Never ask anyone to paste a private key, token or password into chat.
- Never write a secret into a file in this repository.
- Never put a server secret into a `VITE_` variable.
- Never log tokens, keys or personal data.
