# Section 6: DESIGN SYSTEM (GUI) - ENGLISH COPY

---------------------------------------------------------------------
Philosophy: clean, dark, generous empty space, minimalist, one
primary action per screen, nothing decorative that costs performance.

6.1 Tokens (CSS variables)
  :root {
    --bg-0:#211f1c; --bg-1:#262421; --bg-2:#2f2d2a; --bg-3:#3a3733;
    --border:#3d3a36;
    --text-1:#ffffff; --text-2:#bababa; --text-3:#8b8987;
    --accent:#81b64c; --accent-hover:#95c65f; --accent-press:#6d9a3f;
    --board-light:#eeeed2; --board-dark:#769656;
    --highlight-move:rgba(255,255,80,.45);
    --highlight-legal:rgba(0,0,0,.18);
    --danger:#e5534b; --warning:#f0b232; --info:#5b9bd5;
    --radius:10px;
  }
Dark theme by default, plus a light theme. Board themes: Classic
Green, Wood, Blue, Gray, Rose, High Contrast.

6.2 Layout
  - Desktop/web: collapsible left sidebar (icons + labels, 220 px -> 64 px icons only), central content max 1200 px.
  - Mobile web: bottom bar with 5 icons (Play, Puzzles, Friends, Learn, Profile). Full-width board.
  - Nav items (max 7): Play, Puzzles, Learn, Friends, Analysis, Profile, Settings.
  - Font: Inter with system-ui fallback, weights 400/600/700, scale 12/14/16/20/28/40. Icons: Lucide. Spacing in multiples of 4 px.
  - Windows app: custom minimal title bar (drag region, minimize, maximize, close) that matches the tokens; keep native snap behaviour; remember window size and position.
  - Respect prefers-reduced-motion and prefers-color-scheme.
  - Accessibility: WCAG AA contrast, full keyboard navigation, aria-labels, 44 px touch targets, colour-blind-safe highlights.
  - Skeletons instead of spinners. Hover 120 ms, page transitions 180 ms. No heavy blur / backdrop-filter / animated gradients / large GIF backgrounds (these cause lag).

6.3 Key screens
  1. HOME: one big "Play" card (time control chips + green "Play" button), daily puzzle card, friends online, streak. Nothing else.
  2. PLAY: tabs "Online", "Bots", "Friend". Time chips: Bullet (1+0, 2+1), Blitz (3+0, 3+2, 5+0), Rapid (10+0, 15+10), Daily (1-3 days). Green button "Find match".
  3. GAME: large board; players above/below with avatar, flag, rating, clock; right panel with move list and buttons (Offer draw, Resign, Chat, Flip board); evaluation bar only in Analysis.
  4. PROFILE: banner, avatar, name, flag, bio, badges, ratings per time control, rating graph, history, stats.
  5. FRIENDS: list with presence, my friend code, add by code or username, requests, challenge button.
  6. SETTINGS: Account, Security, Appearance, Board & Pieces, Sound, Privacy, Notifications, Desktop (Windows app only).

6.4 Example English microcopy (use this tone: short, friendly, clear)
  Buttons: "Play", "Find match", "Cancel search", "Resign", "Offer draw", "Accept", "Decline", "Rematch", "Add friend", "Copy code", "Sign in", "Create account", "Continue with Google", "Save changes".
  Errors: "That username is already taken.", "Incorrect email or password.", "You lost your connection. Reconnecting...", "This move is not allowed.", "Your friend code could not be found."
  Empty states: "No friends yet. Share your code to get started."
  Never show raw error codes or stack traces to users.
