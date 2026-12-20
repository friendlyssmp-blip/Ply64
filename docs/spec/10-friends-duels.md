# Section 10: FRIENDS AND PRIVATE DUELS

---------------------------------------------------------------------
  - FRIEND CODE: unique per user, format PLY-XXXX-XXXX (Crockford
    base32 alphabet without ambiguous characters, 8 chars),
    regenerable, copy button and QR code.
  - Add by: code, username, invite link or opt-in hashed contacts.
    Web invite link: <WEB_BASE_URL>/add/CODE. Desktop deep link:
    ply64://add/CODE. Both resolve to the same flow.
  - States: request sent/received/accepted/declined, blocked. Limits:
    500 friends, 20 pending requests.
  - Real-time presence (Supabase Realtime Presence): Online, In game,
    Away, Offline, plus an "Appear offline" option.
  - Challenge a friend: time control, colour (white/black/random),
    rated or casual, time odds. The friend gets an in-app toast and
    badge (and a native Windows notification if the app is minimised).
    Challenges expire after 5 minutes.
  - Shareable duel link <WEB_BASE_URL>/c/CODE and ply64://c/CODE to
    challenge anyone, friend or not.
  - Head-to-head history with each friend (for example 5-3) and a
    "Rematch" button.
  - Spectate friends' games (read-only, optional 10 s delay).
  - Notifications: in-app always; native Windows notifications on
    desktop; Web Push (VAPID, free) optional on web.
