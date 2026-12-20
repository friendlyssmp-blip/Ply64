# Section 12: BOARD, ANIMATION, PHYSICS AND PERFORMANCE

---------------------------------------------------------------------
HARD REQUIREMENT: input latency under 16 ms and a stable 60 fps on
the low-end reference PC (Section 1).

  - Render with DOM + transform: translate3d, or Canvas 2D (choose and
    justify in DECISIONS.md). Pieces as pre-rasterised SVG or a sprite
    atlas.
  - Drag with Pointer Events (setPointerCapture) and a single
    requestAnimationFrame loop. FORBIDDEN: re-rendering React
    components while dragging; mutate the node through refs.
  - Animate only transform and opacity (GPU compositor). Never
    top/left/width/height.
  - Piece physics with a tiny custom spring integrator (no heavy
    library):
      * Lift: scale 1.0 -> 1.12, soft shadow, slight tilt by pointer
        velocity.
      * Critically damped follow, no perceptible lag.
      * Drop on a legal square: slightly under-damped spring settle
        (minimal bounce).
      * Illegal drop: spring back with a short shake.
      * Capture: captured piece exits with rotation + fade + 6-10
        lightweight particles from a reusable pool (no allocations in
        the loop).
      * Checkmate: ripple on the king and a flash. Promotion: scale
        morph.
  - Click-click move input also works; legal squares as dots; last
    move highlighted; right-click arrows and highlights.
  - Sounds for move, capture, check, castle, game end via a
    preloaded AudioContext with volume control. Short vibration on
    touch devices.
  - PERFORMANCE BUDGETS: initial JS < 250 KB gzip (engine excluded);
    engine WASM loaded on demand; images WebP/AVIF; route-level code
    splitting; web Lighthouse Performance >= 90 on mobile; desktop cold
    start to interactive under 3 s on the reference PC; idle memory of
    the app under ~300 MB; no layout thrash.
  - "Effects quality" setting: High / Medium / Low (Low = no particles
    or shadows). Auto-detect: if fps stays under 50, suggest Low.
  - Online latency: optimistic client move, server confirmation; on
    rejection, animate back smoothly.
  - Profile with DevTools Performance and record the numbers in
    PROGRESS.md for every phase that touches rendering. Do not claim
    "no lag" without measuring.
