# Section 19: FREE-TIER LIMITS AND HOW TO HANDLE THEM

---------------------------------------------------------------------
  - SMS verification is not free -> unverified optional phone +
    PhoneVerifier interface.
  - Supabase pauses idle free projects -> weekly keep-alive workflow.
  - Concurrent Realtime connection cap -> GameTransport abstraction,
    close channels of finished games, Durable Objects fallback.
  - Limited DB/file storage -> compress images, cap puzzles near
    20,000, archive old PGNs compressed, delete aborted games.
  - Edge Function invocation limits -> push logic into SQL (RPC) where
    possible; never call a function per clock tick.
  - Windows code signing is paid -> SmartScreen warning documented;
    SignPath Foundation to be investigated.
  - Microsoft Store / Google Play / Apple fees -> not part of v1;
    distribution via GitHub Releases (Windows) and the web/PWA (all
    other platforms).
  - Email quotas -> Brevo free SMTP, critical emails only.
  - GitHub Actions minutes are free for public repos.
