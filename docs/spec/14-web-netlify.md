# Section 14: WEB VERSION AND NETLIFY

---------------------------------------------------------------------
  - apps/web builds a static SPA/PWA from the same packages/app code
    with the same features as the desktop app (except the Windows-only
    extras).
  - Prepare netlify.toml now: build command, publish directory, SPA
    redirect (/* -> /index.html, 200), security headers (CSP, HSTS,
    etc.), cache headers for hashed assets. Deployment itself happens
    later; document the exact steps in docs/DEPLOY_WEB.md including
    which environment variables to set in Netlify (names only).
  - PWA: manifest, icons, service worker with offline support for bot
    games, puzzles and lessons. Installable from the browser.
  - A small static page "You're signed in. You can return to the Ply64
    app." for OAuth/email confirmations that began in the desktop app.
  - The web build must never contain any secret from Section 5.
