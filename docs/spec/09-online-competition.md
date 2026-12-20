# Section 9: COMPETITIVE ONLINE SYSTEM (100% REAL)

---------------------------------------------------------------------
9.1 Rating
  - Glicko-2 (fairer than classic Elo: includes uncertainty RD and
    volatility). Show a simple Elo-like number.
  - Separate ratings: Bullet, Blitz, Rapid, Daily (+ Puzzles and Bot
    Practice).
  - Start at 1200, RD 350; "provisional" (shown with "?") for roughly
    the first 20 games.
  - Computed ONLY on the server when a game ends (one transaction).
    Store rating history for the graph.
  - Optional cosmetic leagues (Bronze -> Master), decoration only.

9.2 Fair matchmaking
Queue table matchmaking_queue processed by a scheduled function or
trigger:
  - Initial window +-50 rating, widening +25 every 5 s up to +-400.
  - Priority: same time control > smallest rating gap > lowest
    combined RD > longest wait.
  - Avoid pairing the same opponent more than twice in a row; balance
    colours using recent history.
  - Options: custom range (+-100 / +-200 / any).
  - After 30 s with no opponent, OFFER (never force) "Play a bot at
    your level" while staying in the queue. Never disguise a bot as a
    human; bots are always labelled.
  - Cancel anytime; one active search per user.

9.3 Game rules and server authority
  - Time controls with increment or delay.
  - Full legal move set: castling, en passant, promotion (visual
    picker), check, checkmate, stalemate.
  - Draws: agreement, threefold repetition, 50-move rule, insufficient
    material, stalemate.
  - Resign, offer draw (limited), abort in the first 2 moves without
    penalty.
  - Premoves (setting) and optional move confirmation on touch
    screens.
  - Each move request carries the game id and expected ply number so
    duplicates and out-of-order moves are rejected (idempotency).
  - Moves are validated by an Edge Function using chess.js and written
    with the service role; clients only send intent. Measure the
    round-trip latency; if it is too high for bullet, document it and
    apply optimistic UI plus the Durable Objects fallback.
  - CLOCKS: the server stores the timestamp of each move and computes
    remaining time lazily. Clients animate locally and sync with a
    server time offset. Timeouts are detected by (a) either client
    calling claim_timeout, which the server verifies against
    timestamps, and (b) a pg_cron sweep every minute as a backstop
    (and for Daily games).
  - Disconnects: 60 s grace with automatic reconnection; otherwise
    loss by abandonment. On reconnect, restore exact state and clocks.
  - No two active games of the same time control per user.
  - In-game chat (quick phrases + filtered free text), mute, report.
  - One-click rematch with swapped colours.

9.4 Anti-cheat (basic and free)
  - Full server validation; detect multi-accounts by simple patterns
    (same device/IP playing each other).
  - Post-game stats: sustained abnormally high accuracy plus constant
    move timing -> flag for review (no automatic bans).
  - visibilitychange events logged as a weak signal only.
  - Minimal admin moderation panel for reports.
