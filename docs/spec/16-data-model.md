# Section 16: DATA MODEL (INITIAL POSTGRESQL SCHEMA)

---------------------------------------------------------------------
Versioned SQL migrations in supabase/migrations/. All tables have RLS.
  - profiles (id = auth.users.id, username, display_name, avatar_url,
    banner_url, bio, country, friend_code, privacy jsonb, created_at)
  - phone_numbers (user_id, e164_hash, encrypted_value, verified) -
    owner-only
  - ratings (user_id, category, rating, rd, volatility, games,
    updated_at)
  - rating_history (user_id, category, rating, game_id, at)
  - games (id, white_id, black_id, time_control, rated, pgn, fen,
    status, result, termination, clocks jsonb, started_at, ended_at)
  - moves (game_id, ply, san, uci, fen_after, clock_ms, at)
  - matchmaking_queue (user_id, category, rating, rd, range, joined_at)
  - friendships (user_a, user_b, status, created_at) with ordering and
    uniqueness constraints
  - challenges (id, from_id, to_id, settings jsonb, status, expires_at)
  - blocks, reports, notifications
  - puzzles, puzzle_attempts, lessons_progress
  - login_events (user_id, device, ip_hash, country, at)
Indexes on every search/matchmaking field. Transactional functions
(RPC) and edge functions: join_queue, leave_queue, make_move, resign,
offer_draw, claim_timeout, finish_game (Glicko-2),
send_friend_request, respond_friend_request, create_challenge.
pg_cron jobs: matchmaking tick, timeout sweep, expired challenges,
stale queue cleanup, keep-alive.
