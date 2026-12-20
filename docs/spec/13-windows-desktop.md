# Section 13: WINDOWS DESKTOP APP (Electron)

---------------------------------------------------------------------
The Windows app is a first-class product, as complete as the web
version, installed like a normal program (like Unknow-Launcher).

  - Target: Windows 10 and 11, x64.
  - Installer: electron-builder NSIS, per-user install (no admin
    needed), Start Menu + Desktop shortcuts, clean uninstaller,
    English installer text, multi-size app icon (.ico) generated from
    an ORIGINAL Ply64 logo (create a simple SVG logo yourself). Also
    produce a portable .exe artifact.
  - Auto-update: electron-updater using GitHub Releases. Check on
    start and every few hours; show a minimal "Update available /
    Restart to update" prompt. No tokens in the app.
  - SmartScreen: an unsigned installer shows a Windows SmartScreen
    warning. Code-signing certificates are paid. Document this
    honestly in the README and look into SignPath Foundation (free
    code signing for open-source projects) once the repo is public;
    verify eligibility before promising anything.
  - Security hardening: contextIsolation true, nodeIntegration false,
    sandbox true, a minimal preload exposing an allow-listed API via
    contextBridge, validate IPC senders, strict CSP, never load remote
    code, block navigation to unknown origins, open external links in
    the default browser.
  - Single-instance lock. A second launch focuses the existing window
    and forwards any ply64:// link to it.
  - Deep links: register the ply64:// protocol. Used for OAuth return
    (Google sign-in opens the system browser with PKCE and returns to
    ply64://auth/callback), email-confirmation return, friend invites
    (ply64://add/CODE) and duel links (ply64://c/CODE).
  - Native features: Windows notifications for challenges, friend
    requests and your turn in Daily games; system tray icon with
    "Open" and "Quit" (setting "Close to tray", off by default);
    optional "Launch at Windows startup" (off by default); remember
    window bounds and maximised state.
  - Offline: bots, local board, analysis of saved games, puzzles and
    lessons work with no internet. Online features show a clear
    English offline banner and reconnect automatically.
  - Settings > Desktop (Windows app only): startup, tray, update
    channel, hardware acceleration toggle, "Open logs folder".
  - Logs: local rotating log files (no secrets, no personal data).
  - Build scripts (PowerShell-safe): npm run dev:web, dev:desktop,
    build:web, build:desktop, dist:win.
  - Releases: pushing a tag vX.Y.Z triggers a GitHub Actions workflow
    that builds the installer on windows-latest and publishes a
    GitHub Release with the installer, the portable exe, the update
    metadata (latest.yml) and checksums. Release notes in English.
