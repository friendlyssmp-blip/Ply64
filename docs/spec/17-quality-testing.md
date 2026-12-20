# Section 17: QUALITY, CI/CD AND TESTING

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
