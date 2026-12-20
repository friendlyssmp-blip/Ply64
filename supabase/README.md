# Supabase

Versioned SQL migrations, edge functions and seed data.
No secrets go in this folder.

## Project

Hosted project: `xzwldacuvndbmveukebq` (free plan). The public URL and
publishable key live in `.env.local` at the repository root (ignored by
Git). The server-side secret key never goes into the app or the repo.

## Apply migrations and auth settings

Migrations need admin access. Two ways:

1. Automatic (recommended). Put a personal access token in `.env.local`
   as `SUPABASE_ACCESS_TOKEN=...` (create one at
   https://supabase.com/dashboard/account/tokens) or run
   `npx supabase login` once in PowerShell. Then:

   ```powershell
   npm run db:apply
   npm run db:apply -- --write-service-key   # stores the secret key in .env.local for RLS tests
   ```

2. Manual. Open **SQL Editor** in the dashboard and run each file in
   `supabase/migrations/` in order (`20261220000001_profiles.sql`,
   `20261220000002_security.sql`, `20261220000003_security_fixes.sql`).
   Only run a file that has not been applied yet: the first two are not
   idempotent. Then set in **Authentication >
   URL Configuration**:
   - Site URL: `http://127.0.0.1:5173` for development (set the final
     web URL in Phase 11).
   - Redirect URLs: `http://127.0.0.1:5173/**`,
     `http://localhost:5173/**`, `http://127.0.0.1:4173/**`,
     `http://localhost:4173/**`, `ply64://auth/callback`.
   - **Authentication > Providers > Email**: confirm email on; minimum
     password length 10.

Pages in the dashboard that need manual values (by the project owner):

- **Authentication > Attack Protection**: enable Cloudflare Turnstile
  and paste the Turnstile secret. Put the site key in `.env.local` as
  `VITE_TURNSTILE_SITE_KEY`.
- **Authentication > Providers > Google**: enable Google with OAuth
  client id and secret from Google Cloud, with the authorized redirect
  URI shown by Supabase.
- Custom SMTP (Brevo free) for real sign-up e-mails to arbitrary
  addresses; the built-in sender is limited.

## RLS tests

```powershell
npm run test:rls
```

Needs `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` and
`SUPABASE_SERVICE_ROLE_KEY` (service_role or secret key) in the
environment or `.env.local`. The script creates two temporary users,
checks isolation (profiles, phone, login history, sessions, recovery
codes, RPCs) and deletes the users.

## Planned migrations

Phase 6 adds games and moves; Phase 7 ratings; Phase 8 friends; Phase 9
puzzles and lessons.
