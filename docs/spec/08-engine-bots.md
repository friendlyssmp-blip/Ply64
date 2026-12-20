# Section 8: ENGINE, BOTS AND ANALYSIS

---------------------------------------------------------------------
8.1 Stockfish integration
  - Lazy-load Stockfish only when needed, inside a Web Worker. Default
    to the single-thread lite WASM build (no special headers, works on
    modest PCs). Optional multi-thread build when the platform allows
    COOP/COEP (the Electron shell can set these headers).
  - UCI protocol layer with a command queue, cancellation ("stop") and
    safety timeouts. All computation off the main thread.

8.2 Bots (a complete system)
Create at least 20 bots with a name, personality and ORIGINAL
illustrated avatar (no copyrighted images):

  Level 1 Beginner ...... about 250-600:  Skill Level 0-2, depth 1-2,
                          deliberate mistakes 25-40 %
  Level 2 Casual ........ about 700-1100: UCI_LimitStrength + UCI_Elo,
                          depth 3-5
  Level 3 Intermediate .. about 1200-1600: UCI_Elo 1320-1600,
                          movetime 200-500 ms
  Level 4 Advanced ...... about 1700-2200: UCI_Elo 1700-2200,
                          movetime 500-1000 ms
  Level 5 Expert/Master . about 2300-3200: full strength with a
                          per-move time cap

Make them feel human:
  - Variable thinking time (longer in complex positions, short in
    openings).
  - Lightweight opening book (own JSON built from the CC0
    lichess-org/chess-openings dataset) with style per personality.
  - Believable mistakes: with probability p, pick among the top 2-3
    lines (MultiPV) instead of the best, calibrated per level.
  - Optional short chat lines the player can disable.
  - Options: colour, time control, time odds, allow takebacks, hints
    (off by default).
  - Bot games never affect the competitive rating (separate optional
    practice rating).
  - Bots always play offline (works with no internet in the desktop
    app).

8.3 Post-game analysis
  - Background evaluation move by move with a progress bar.
  - Move labels: Brilliant, Great, Best, Good, Inaccuracy, Mistake,
    Blunder.
  - Accuracy % per player, evaluation graph, live evaluation bar,
    best-move arrows, keyboard replay.
  - Export PGN and FEN, copy game link.
