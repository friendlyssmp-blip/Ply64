import {
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
} from "react";
import type { Color, GameStatus, MoveInfo, PieceSymbol, Square } from "@ply64/core";
import { useBoardStore } from "../stores/boardStore";
import type { BoardSettings } from "../lib/boardSettings";
import { findBoardTheme } from "./themes";
import { Piece } from "./pieces";
import {
  coordsToSquare,
  DISPLAY_SQUARES,
  FILES,
  parseFen,
  squareToCoords,
  type FenPiece,
} from "./geometry";
import { clamp, createSpring, stepSpring, type Spring } from "./physics";
import type { AnimationSpeed, EffectsQuality, Orientation } from "./options";

const FOLLOW_OMEGA = 62;
const LIFT_SCALE = 1.12;
const SETTLE_OMEGA = 34;
const BACK_OMEGA = 30;
const PARTICLE_GRAVITY = 900;
const WHITE_DUST = ["#f4f4ee", "#d8d8ce", "#c2c2b6"];
const BLACK_DUST = ["#4a4744", "#6c6863", "#2d2b29"];

let lowFpsSuggested = false;

export interface BoardLabels {
  board: string;
  promotionTitle: string;
  promotion: Record<"q" | "r" | "b" | "n", string>;
}

export interface BoardViewProps {
  fen: string;
  orientation: Orientation;
  turn: Color;
  interactive: boolean;
  lastMove: { from: Square; to: Square } | null;
  checkSquare: Square | null;
  status: GameStatus;
  legalMovesFor: (from: Square) => MoveInfo[];
  onMove: (from: Square, to: Square, promotion?: string) => void;
  labels: BoardLabels;
  onLowFps?: () => void;
  /** Extra arrows drawn above the board, for example a hint arrow. */
  extraArrows?: { from: Square; to: Square }[];
}

interface DragState {
  from: Square;
  color: Color;
  pointerId: number;
  el: HTMLDivElement;
  baseX: number;
  baseY: number;
  x: Spring;
  y: Spring;
  scale: Spring;
  targetX: number;
  targetY: number;
  tilt: number;
  vx: number;
  prevX: number;
  prevY: number;
  prevT: number;
  startX: number;
  startY: number;
  moved: boolean;
  rectLeft: number;
  rectTop: number;
  cell: number;
}

interface SettleState {
  el: HTMLDivElement;
  baseX: number;
  baseY: number;
  sx: Spring;
  sy: Spring;
  scale: Spring;
  mode: "settle" | "back";
  omega: number;
  zeta: number;
  start: number;
  shadow: boolean;
}

interface Ghost {
  el: HTMLDivElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vr: number;
  life: number;
  ttl: number;
}

interface Particle {
  el: HTMLSpanElement;
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  ttl: number;
}

interface AnimState {
  raf: number | null;
  last: number;
  drag: DragState | null;
  settle: SettleState | null;
  ghosts: Ghost[];
  particles: Particle[];
  fpsFrames: number;
  fpsStart: number;
}

interface PendingMove {
  to: Square;
  offsetX: number;
  offsetY: number;
  captured: { x: number; y: number; color: Color; svg: string } | null;
}

interface Arrow {
  from: Square;
  to: Square;
}

function speedFactor(speed: AnimationSpeed): number {
  switch (speed) {
    case "off":
      return 0;
    case "fast":
      return 1.5;
    case "slow":
      return 0.65;
    default:
      return 1;
  }
}

function pieceTransform(x: number, y: number, scale = 1, tilt = 0): string {
  const tx = Math.round(x * 100) / 100;
  const ty = Math.round(y * 100) / 100;
  let value = `translate3d(${tx}px, ${ty}px, 0)`;
  if (tilt !== 0) value += ` rotate(${Math.round(tilt * 100) / 100}deg)`;
  if (scale !== 1) value += ` scale(${Math.round(scale * 1000) / 1000})`;
  return value;
}

export function BoardView({
  fen,
  orientation,
  turn,
  interactive,
  lastMove,
  checkSquare,
  status,
  legalMovesFor,
  onMove,
  labels,
  onLowFps,
  extraArrows,
}: BoardViewProps) {
  const store = useBoardStore();
  const settings: BoardSettings = store;
  const theme = findBoardTheme(settings.themeId);

  const boardRef = useRef<HTMLDivElement>(null);
  const fxLayerRef = useRef<HTMLDivElement>(null);
  const pieceNodes = useRef(new Map<Square, HTMLDivElement>());
  const animRef = useRef<AnimState>({
    raf: null,
    last: 0,
    drag: null,
    settle: null,
    ghosts: [],
    particles: [],
    fpsFrames: 0,
    fpsStart: 0,
  });
  const pendingRef = useRef<PendingMove | null>(null);
  const arrowStartRef = useRef<{ square: Square; x: number; y: number } | null>(null);

  const [size, setSize] = useState(0);
  const [selected, setSelected] = useState<Square | null>(null);
  const [promotion, setPromotion] = useState<{ from: Square; to: Square; color: Color } | null>(
    null,
  );
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [marked, setMarked] = useState<Square[]>([]);

  const pieces = useMemo(() => parseFen(fen), [fen]);
  const pieceMap = useMemo(() => {
    const map = new Map<Square, FenPiece>();
    for (const piece of pieces) map.set(piece.square, piece);
    return map;
  }, [pieces]);
  const pieceMapRef = useRef(pieceMap);
  pieceMapRef.current = pieceMap;

  const latest = useRef({
    size,
    orientation,
    interactive,
    legalMovesFor,
    onMove,
    settings,
    onLowFps,
    turn,
  });
  latest.current = { size, orientation, interactive, legalMovesFor, onMove, settings, onLowFps, turn };

  const basePos = (square: Square, orient: Orientation, cellSize: number) => {
    const { col, row } = squareToCoords(square, orient);
    return { x: col * cellSize, y: row * cellSize };
  };

  // Measure the board for pixel based piece transforms.
  useEffect(() => {
    const el = boardRef.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      setSize((prev) => (prev === width ? prev : width));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Create the reusable particle pool once.
  useEffect(() => {
    const layer = fxLayerRef.current;
    if (!layer) return;
    const particles: Particle[] = [];
    for (let i = 0; i < 12; i++) {
      const el = document.createElement("span");
      el.className = "board-particle";
      el.style.display = "none";
      layer.appendChild(el);
      particles.push({ el, active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, ttl: 0 });
    }
    animRef.current.particles = particles;
    return () => {
      for (const particle of particles) particle.el.remove();
      animRef.current.particles = [];
    };
  }, []);

  // Stop the loop when the board unmounts.
  useEffect(() => {
    return () => {
      if (animRef.current.raf !== null) cancelAnimationFrame(animRef.current.raf);
      animRef.current.raf = null;
    };
  }, []);

  useEffect(() => {
    setSelected(null);
    setPromotion(null);
    setArrows([]);
    setMarked([]);
  }, [fen]);

  useEffect(() => {
    if (!interactive) setSelected(null);
  }, [interactive]);

  const ensureLoop = () => {
    if (animRef.current.raf !== null) return;
    animRef.current.last = performance.now();
    animRef.current.raf = requestAnimationFrame(tick);
  };

  const tick = (now: number) => {
    animRef.current.raf = null;
    if (frameRef.current(now)) {
      animRef.current.raf = requestAnimationFrame(tick);
    }
  };

  const frameRef = useRef<(now: number) => boolean>(() => false);
  frameRef.current = (now: number): boolean => {
    const anim = animRef.current;
    const st = latest.current;
    const dt = Math.min(0.033, Math.max(0.001, (now - anim.last) / 1000));
    anim.last = now;
    let active = false;

    const drag = anim.drag;
    if (drag) {
      active = true;
      stepSpring(drag.x, drag.targetX, FOLLOW_OMEGA, 1, dt);
      stepSpring(drag.y, drag.targetY, FOLLOW_OMEGA, 1, dt);
      stepSpring(drag.scale, LIFT_SCALE, 30, 0.9, dt);
      const tiltTarget = clamp(-drag.vx * 0.05, -8, 8);
      drag.tilt += (tiltTarget - drag.tilt) * Math.min(1, dt * 16);
      drag.el.style.transform = pieceTransform(drag.x.x, drag.y.x, drag.scale.x, drag.tilt);
    }

    const settle = anim.settle;
    if (settle) {
      active = true;
      stepSpring(settle.sx, 0, settle.omega, settle.zeta, dt);
      stepSpring(settle.sy, 0, settle.omega, settle.zeta, dt);
      stepSpring(settle.scale, 1, settle.omega, settle.zeta, dt);
      let shake = 0;
      if (settle.mode === "back") {
        const t = (now - settle.start) / 1000;
        shake = Math.sin(t * 46) * 5 * Math.exp(-t * 10);
      }
      const done =
        Math.abs(settle.sx.x) < 0.15 &&
        Math.abs(settle.sx.v) < 1 &&
        Math.abs(settle.sy.x) < 0.15 &&
        Math.abs(settle.sy.v) < 1 &&
        Math.abs(settle.scale.x - 1) < 0.005 &&
        (settle.mode !== "back" || now - settle.start > 320);
      if (done) {
        settle.el.style.transform = pieceTransform(settle.baseX, settle.baseY);
        settle.el.classList.remove("is-settling");
        if (settle.shadow) settle.el.classList.remove("is-dragging");
        settle.el.style.zIndex = "";
        anim.settle = null;
      } else {
        settle.el.style.transform = pieceTransform(
          settle.baseX + settle.sx.x + shake,
          settle.baseY + settle.sy.x,
          settle.scale.x,
        );
      }
    }

    for (let i = anim.ghosts.length - 1; i >= 0; i--) {
      const ghost = anim.ghosts[i]!;
      ghost.life += dt;
      if (ghost.life >= ghost.ttl) {
        ghost.el.remove();
        anim.ghosts.splice(i, 1);
        continue;
      }
      active = true;
      const progress = ghost.life / ghost.ttl;
      ghost.x += ghost.vx * dt;
      ghost.y += ghost.vy * dt;
      ghost.rot += ghost.vr * dt;
      ghost.el.style.transform = `translate3d(${ghost.x.toFixed(1)}px, ${ghost.y.toFixed(1)}px, 0) rotate(${ghost.rot.toFixed(1)}deg) scale(${(1 - 0.35 * progress).toFixed(3)})`;
      ghost.el.style.opacity = String(1 - progress * progress);
    }

    for (const particle of anim.particles) {
      if (!particle.active) continue;
      active = true;
      particle.life += dt;
      if (particle.life >= particle.ttl) {
        particle.active = false;
        particle.el.style.display = "none";
        continue;
      }
      particle.vy += PARTICLE_GRAVITY * dt;
      particle.x += particle.vx * dt;
      particle.y += particle.vy * dt;
      const progress = particle.life / particle.ttl;
      particle.el.style.transform = `translate3d(${particle.x.toFixed(1)}px, ${particle.y.toFixed(1)}px, 0)`;
      particle.el.style.opacity = String(1 - progress);
    }

    if (active) {
      if (anim.fpsFrames === 0) anim.fpsStart = now;
      anim.fpsFrames += 1;
      const elapsed = now - anim.fpsStart;
      if (anim.fpsFrames >= 40 && elapsed > 0) {
        const fps = ((anim.fpsFrames - 1) * 1000) / elapsed;
        anim.fpsFrames = 0;
        if (fps < 50 && !lowFpsSuggested) {
          lowFpsSuggested = true;
          st.onLowFps?.();
        }
      }
    } else {
      anim.fpsFrames = 0;
    }

    return active;
  };

  const clearCurrentSettle = () => {
    const settle = animRef.current.settle;
    if (!settle) return;
    settle.el.style.transform = pieceTransform(settle.baseX, settle.baseY);
    settle.el.classList.remove("is-settling", "is-dragging");
    settle.el.style.zIndex = "";
    animRef.current.settle = null;
  };

  const startBack = (drag: DragState) => {
    const anim = animRef.current;
    const settle: SettleState = {
      el: drag.el,
      baseX: drag.baseX,
      baseY: drag.baseY,
      sx: createSpring(drag.x.x - drag.baseX, drag.x.v),
      sy: createSpring(drag.y.x - drag.baseY, drag.y.v),
      scale: createSpring(drag.scale.x, 0),
      mode: "back",
      omega: BACK_OMEGA,
      zeta: 0.55,
      start: performance.now(),
      shadow: drag.el.classList.contains("is-dragging"),
    };
    clearCurrentSettle();
    anim.settle = settle;
    ensureLoop();
  };

  const spawnCaptureFx = (
    captured: NonNullable<PendingMove["captured"]>,
    quality: EffectsQuality,
    effectsSize: number,
  ) => {
    const anim = animRef.current;
    const layer = fxLayerRef.current;
    if (!layer || quality === "low") return;

    if (captured.svg) {
      const ghostEl = document.createElement("div");
      ghostEl.style.position = "absolute";
      ghostEl.style.left = "0";
      ghostEl.style.top = "0";
      ghostEl.style.width = `${effectsSize}px`;
      ghostEl.style.height = `${effectsSize}px`;
      ghostEl.style.pointerEvents = "none";
      ghostEl.style.willChange = "transform, opacity";
      ghostEl.innerHTML = captured.svg;
      layer.appendChild(ghostEl);
      const dir = captured.x < effectsSize * 4 ? -1 : 1;
      const ghost: Ghost = {
        el: ghostEl,
        x: captured.x,
        y: captured.y,
        vx: dir * 40,
        vy: 140,
        rot: 0,
        vr: dir * 240,
        life: 0,
        ttl: 0.28,
      };
      ghostEl.style.transform = `translate3d(${ghost.x}px, ${ghost.y}px, 0)`;
      anim.ghosts.push(ghost);
    }

    const count = quality === "high" ? 8 : 5;
    const palette = captured.color === "w" ? WHITE_DUST : BLACK_DUST;
    const dotSize = Math.max(4, Math.round(effectsSize * 0.1));
    const centerX = captured.x + effectsSize / 2;
    const centerY = captured.y + effectsSize / 2;
    let spawned = 0;
    for (const particle of anim.particles) {
      if (spawned >= count) break;
      if (particle.active) continue;
      const angle = (Math.PI * 2 * spawned) / count + Math.random() * 0.6;
      const speed = 90 + Math.random() * 150;
      particle.active = true;
      particle.x = centerX - dotSize / 2;
      particle.y = centerY - dotSize / 2;
      particle.vx = Math.cos(angle) * speed;
      particle.vy = Math.sin(angle) * speed - 60;
      particle.life = 0;
      particle.ttl = 0.32 + Math.random() * 0.18;
      particle.el.style.display = "block";
      particle.el.style.width = `${dotSize}px`;
      particle.el.style.height = `${dotSize}px`;
      particle.el.style.background = palette[spawned % palette.length]!;
      particle.el.style.opacity = "1";
      particle.el.style.transform = `translate3d(${particle.x.toFixed(1)}px, ${particle.y.toFixed(1)}px, 0)`;
      spawned += 1;
    }
    ensureLoop();
  };

  const commitMove = (
    from: Square,
    to: Square,
    promotionPiece?: string,
    dropOffset?: { dx: number; dy: number },
  ): boolean => {
    const st = latest.current;
    if (!st.interactive) return false;
    const candidates = st.legalMovesFor(from).filter((move) => move.to === to);
    if (candidates.length === 0) return false;
    const move = promotionPiece
      ? candidates.find((candidate) => candidate.promotion === promotionPiece)
      : (candidates.find((candidate) => candidate.promotion === undefined) ??
        candidates.find((candidate) => candidate.promotion === "q"));
    if (!move) return false;

    const destBase = basePos(to, st.orientation, st.size);
    const sourceBase = basePos(from, st.orientation, st.size);
    let captured: PendingMove["captured"] = null;
    if (move.isCapture) {
      const capturedSquare = (move.isEnPassant ? `${to[0]}${from[1]}` : to) as Square;
      const capturedBase = basePos(capturedSquare, st.orientation, st.size);
      const node = pieceNodes.current.get(capturedSquare);
      const svg = node?.querySelector("svg")?.outerHTML ?? "";
      const color = pieceMapRef.current.get(capturedSquare)?.color ?? move.color;
      captured = { x: capturedBase.x, y: capturedBase.y, color, svg };
    }

    pendingRef.current = {
      to,
      offsetX: dropOffset ? dropOffset.dx : sourceBase.x - destBase.x,
      offsetY: dropOffset ? dropOffset.dy : sourceBase.y - destBase.y,
      captured,
    };
    setSelected(null);
    setPromotion(null);
    st.onMove(from, to, move.promotion);
    return true;
  };

  // After a move the board re-renders with the new FEN. Start the settle
  // animation and the capture effects on the freshly rendered nodes.
  useLayoutEffect(() => {
    const pending = pendingRef.current;
    if (!pending) return;
    pendingRef.current = null;
    const st = latest.current;
    const anim = animRef.current;
    const el = pieceNodes.current.get(pending.to);
    const base = basePos(pending.to, st.orientation, st.size);
    const factor = speedFactor(st.settings.animationSpeed);

    if (el && factor > 0 && (pending.offsetX !== 0 || pending.offsetY !== 0)) {
      clearCurrentSettle();
      el.classList.add("is-settling");
      if (st.settings.effectsQuality !== "low") el.classList.add("is-dragging");
      anim.settle = {
        el,
        baseX: base.x,
        baseY: base.y,
        sx: createSpring(pending.offsetX),
        sy: createSpring(pending.offsetY),
        scale: createSpring(1.1),
        mode: "settle",
        omega: SETTLE_OMEGA * factor,
        zeta: 0.62,
        start: performance.now(),
        shadow: st.settings.effectsQuality !== "low",
      };
      ensureLoop();
    }

    if (pending.captured) {
      spawnCaptureFx(pending.captured, st.settings.effectsQuality, st.size);
    }
  }, [fen]);

  const squareFromPointer = (
    clientX: number,
    clientY: number,
    rectLeft: number,
    rectTop: number,
    cell: number,
    orient: Orientation,
  ): Square | null => {
    const col = Math.floor((clientX - rectLeft) / cell);
    const row = Math.floor((clientY - rectTop) / cell);
    return coordsToSquare(col, row, orient);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const board = boardRef.current;
    if (!board) return;
    if ((event.target as HTMLElement).closest("[data-board-ui]")) return;
    const rect = board.getBoundingClientRect();
    if (rect.width <= 0) return;
    const cell = rect.width / 8;
    const st = latest.current;
    const square = squareFromPointer(event.clientX, event.clientY, rect.left, rect.top, cell, st.orientation);
    if (!square) return;

    if (event.button === 2) {
      arrowStartRef.current = { square, x: event.clientX, y: event.clientY };
      board.setPointerCapture(event.pointerId);
      return;
    }
    if (event.button !== 0 || !st.interactive || promotion) return;

    const piece = pieceMapRef.current.get(square);
    if (selected && selected !== square) {
      const targets = st.legalMovesFor(selected).filter((move) => move.to === square);
      if (targets.length > 0) {
        if (targets.some((move) => move.promotion) && !st.settings.autoQueen) {
          const color = pieceMapRef.current.get(selected)?.color ?? st.turn;
          setSelected(null);
          setPromotion({ from: selected, to: square, color });
          return;
        }
        commitMove(selected, square, targets.some((move) => move.promotion) ? "q" : undefined);
        return;
      }
    }

    if (piece && piece.color === st.turn) {
      if (selected === square) {
        setSelected(null);
        return;
      }
      setSelected(square);
      const el = pieceNodes.current.get(square);
      if (!el || st.settings.moveInput === "click") return;

      board.setPointerCapture(event.pointerId);
      const base = basePos(square, st.orientation, st.size);
      const localX = event.clientX - rect.left;
      const localY = event.clientY - rect.top;
      const drag: DragState = {
        from: square,
        color: piece.color,
        pointerId: event.pointerId,
        el,
        baseX: base.x,
        baseY: base.y,
        x: createSpring(base.x),
        y: createSpring(base.y),
        scale: createSpring(1),
        targetX: base.x,
        targetY: base.y,
        tilt: 0,
        vx: 0,
        prevX: localX,
        prevY: localY,
        prevT: performance.now(),
        startX: localX,
        startY: localY,
        moved: false,
        rectLeft: rect.left,
        rectTop: rect.top,
        cell,
      };
      clearCurrentSettle();
      animRef.current.drag = drag;
      el.classList.add("is-dragging");
      ensureLoop();
      return;
    }
    if (selected) setSelected(null);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = animRef.current.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    const localX = event.clientX - drag.rectLeft;
    const localY = event.clientY - drag.rectTop;
    const now = performance.now();
    const elapsed = Math.max(1, now - drag.prevT);
    const pointerVx = (localX - drag.prevX) / elapsed;
    drag.vx = drag.vx * 0.6 + pointerVx * 0.4;
    drag.prevX = localX;
    drag.prevY = localY;
    drag.prevT = now;
    if (!drag.moved && Math.hypot(localX - drag.startX, localY - drag.startY) > 3) {
      drag.moved = true;
    }
    drag.targetX = drag.moved ? localX - (drag.startX - drag.baseX) : drag.baseX;
    drag.targetY = drag.moved ? localY - (drag.startY - drag.baseY) : drag.baseY;
  };

  const finishPointer = (event: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const board = boardRef.current;
    const arrow = arrowStartRef.current;
    if (arrow && (event.button === 2 || cancelled)) {
      arrowStartRef.current = null;
      if (board?.hasPointerCapture(event.pointerId)) board.releasePointerCapture(event.pointerId);
      const st = latest.current;
      const rect = board?.getBoundingClientRect();
      if (rect) {
        const square = squareFromPointer(
          event.clientX,
          event.clientY,
          rect.left,
          rect.top,
          rect.width / 8,
          st.orientation,
        );
        const dragged = Math.hypot(event.clientX - arrow.x, event.clientY - arrow.y) > 8;
        if (dragged && square && square !== arrow.square) {
          const from = arrow.square;
          setArrows((prev) =>
            prev.some((item) => item.from === from && item.to === square)
              ? prev.filter((item) => !(item.from === from && item.to === square))
              : [...prev.filter((item) => item.from !== from), { from, to: square }],
          );
        } else if (!dragged) {
          const target = arrow.square;
          setMarked((prev) =>
            prev.includes(target) ? prev.filter((item) => item !== target) : [...prev, target],
          );
        }
      }
      return;
    }

    const drag = animRef.current.drag;
    if (!drag || drag.pointerId !== event.pointerId) return;
    animRef.current.drag = null;
    if (board?.hasPointerCapture(event.pointerId)) board.releasePointerCapture(event.pointerId);
    const st = latest.current;

    const target = cancelled
      ? null
      : squareFromPointer(
          event.clientX,
          event.clientY,
          drag.rectLeft,
          drag.rectTop,
          drag.cell,
          st.orientation,
        );

    if (!cancelled && drag.moved && target && target !== drag.from && st.interactive) {
      const targets = st.legalMovesFor(drag.from).filter((move) => move.to === target);
      if (targets.length > 0) {
        if (targets.some((move) => move.promotion) && !st.settings.autoQueen) {
          drag.el.classList.remove("is-dragging");
          drag.el.style.transform = pieceTransform(drag.baseX, drag.baseY);
          setSelected(null);
          setPromotion({ from: drag.from, to: target, color: drag.color });
          return;
        }
        const destBase = basePos(target, st.orientation, st.size);
        commitMove(
          drag.from,
          target,
          targets.some((move) => move.promotion) ? "q" : undefined,
          { dx: drag.x.x - destBase.x, dy: drag.y.x - destBase.y },
        );
        return;
      }
      startBack(drag);
      setSelected(null);
      return;
    }

    startBack(drag);
    if (drag.moved) setSelected(null);
  };

  const legalTargets = useMemo(() => {
    if (!selected || !interactive) return [] as { square: Square; capture: boolean }[];
    const seen = new Set<Square>();
    const targets: { square: Square; capture: boolean }[] = [];
    for (const move of legalMovesFor(selected)) {
      if (seen.has(move.to)) continue;
      seen.add(move.to);
      targets.push({ square: move.to, capture: move.isCapture });
    }
    return targets;
  }, [selected, fen, interactive, legalMovesFor]);

  const percent = (value: number) => `${value * 12.5}%`;
  const squareBox = (square: Square, extra?: CSSProperties): CSSProperties => {
    const { col, row } = squareToCoords(square, orientation);
    return {
      left: percent(col),
      top: percent(row),
      width: "12.5%",
      height: "12.5%",
      ...extra,
    };
  };
  const isDarkSquare = (square: Square) =>
    ((square.charCodeAt(0) - 97 + Number(square[1]) - 1) % 2 === 0);

  const shownArrows = extraArrows ? [...arrows, ...extraArrows] : arrows;

  let promotionLayout: { left: string; top: string } | null = null;
  if (promotion) {
    const { col, row } = squareToCoords(promotion.to, orientation);
    promotionLayout = {
      left: percent(col),
      top: percent(row <= 3 ? row : row - 3),
    };
  }

  return (
    <div
      ref={boardRef}
      className="board relative aspect-square w-full touch-none overflow-hidden rounded-[var(--radius)] select-none"
      style={{ backgroundColor: theme.dark }}
      role="group"
      aria-label={labels.board}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={(event) => finishPointer(event, false)}
      onPointerCancel={(event) => finishPointer(event, true)}
      onContextMenu={(event) => event.preventDefault()}
      onDragStart={(event) => event.preventDefault()}
    >
      <div className="absolute inset-0" aria-hidden="true">
        {DISPLAY_SQUARES[orientation].map(({ square, dark }) => (
          <div
            key={square}
            className="absolute"
            style={squareBox(square, { backgroundColor: dark ? theme.dark : theme.light })}
          />
        ))}
        {settings.highlightLastMove && lastMove && interactive
          ? [lastMove.from, lastMove.to].map((square) => (
              <div
                key={`last-${square}`}
                className="absolute"
                style={squareBox(square, { backgroundColor: theme.highlightMove })}
              />
            ))
          : null}
        {selected ? (
          <div
            className="absolute"
            style={squareBox(selected, { backgroundColor: theme.highlightSelected })}
          />
        ) : null}
        {marked.map((square) => (
          <div
            key={`mark-${square}`}
            className="absolute"
            style={squareBox(square, { backgroundColor: theme.mark })}
          />
        ))}
        {legalTargets.map(({ square, capture }) =>
          capture ? (
            <div
              key={`target-${square}`}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: percent(squareToCoords(square, orientation).col + 0.5),
                top: percent(squareToCoords(square, orientation).row + 0.5),
                width: "10.5%",
                height: "10.5%",
                transform: "translate(-50%, -50%)",
                border: `0.55rem solid ${theme.legalCapture}`,
              }}
            />
          ) : (
            <div
              key={`target-${square}`}
              className="pointer-events-none absolute rounded-full"
              style={{
                left: percent(squareToCoords(square, orientation).col + 0.5),
                top: percent(squareToCoords(square, orientation).row + 0.5),
                width: "4.2%",
                height: "4.2%",
                transform: "translate(-50%, -50%)",
                backgroundColor: theme.legalDot,
              }}
            />
          ),
        )}
        {checkSquare ? (
          <div
            className={`board-check-square absolute${status === "checkmate" ? " board-checkmate" : ""}`}
            style={squareBox(checkSquare)}
          />
        ) : null}
      </div>

      {shownArrows.length > 0 ? (
        <svg
          viewBox="0 0 8 8"
          className="pointer-events-none absolute inset-0 h-full w-full"
          aria-hidden="true"
        >
          {shownArrows.map((arrow, index) => {
            const from = squareToCoords(arrow.from, orientation);
            const to = squareToCoords(arrow.to, orientation);
            const x1 = from.col + 0.5;
            const y1 = from.row + 0.5;
            const x2 = to.col + 0.5;
            const y2 = to.row + 0.5;
            const dx = x2 - x1;
            const dy = y2 - y1;
            const length = Math.hypot(dx, dy) || 1;
            const ux = dx / length;
            const uy = dy / length;
            const baseX = x2 - ux * 0.46;
            const baseY = y2 - uy * 0.46;
            const leftX = baseX - uy * 0.2;
            const leftY = baseY + ux * 0.2;
            const rightX = baseX + uy * 0.2;
            const rightY = baseY - ux * 0.2;
            return (
              <g key={`${arrow.from}-${arrow.to}-${index}`} opacity={0.8}>
                <line
                  x1={x1}
                  y1={y1}
                  x2={baseX}
                  y2={baseY}
                  stroke="#ffb300"
                  strokeWidth={0.16}
                  strokeLinecap="round"
                />
                <polygon
                  points={`${x2},${y2} ${leftX},${leftY} ${rightX},${rightY}`}
                  fill="#ffb300"
                />
              </g>
            );
          })}
        </svg>
      ) : null}

      <div className="pointer-events-none absolute inset-0">
        {pieces.map((piece) => {
          const x = squareToCoords(piece.square, orientation);
          const px = x.col * size;
          const py = x.row * size;
          return (
            <div
              key={piece.square}
              ref={(el) => {
                if (el) pieceNodes.current.set(piece.square, el);
                else pieceNodes.current.delete(piece.square);
              }}
              className="board-piece absolute top-0 left-0"
              data-square={piece.square}
              style={{
                width: size,
                height: size,
                transform: pieceTransform(px, py),
              }}
            >
              <Piece type={piece.type} color={piece.color} set={settings.pieceSetId} />
            </div>
          );
        })}
      </div>

      {settings.showCoordinates && size > 0 ? (
        <div className="pointer-events-none absolute inset-0" aria-hidden="true">
          {FILES.map((_, index) => {
            const square = coordsToSquare(index, 7, orientation);
            if (!square) return null;
            const dark = isDarkSquare(square);
            return (
              <span
                key={`file-${index}`}
                className="absolute font-semibold"
                style={{
                  left: percent(index),
                  bottom: 2,
                  width: "12.5%",
                  textAlign: "left",
                  paddingLeft: Math.max(2, size * 0.025),
                  fontSize: Math.max(9, size * 0.11),
                  lineHeight: 1,
                  color: dark ? theme.light : theme.dark,
                }}
              >
                {FILES[index]}
              </span>
            );
          })}
          {FILES.map((_, index) => {
            const square = coordsToSquare(0, index, orientation);
            if (!square) return null;
            const dark = isDarkSquare(square);
            return (
              <span
                key={`rank-${index}`}
                className="absolute font-semibold"
                style={{
                  left: Math.max(2, size * 0.025),
                  top: percent(index),
                  paddingTop: Math.max(2, size * 0.025),
                  fontSize: Math.max(9, size * 0.11),
                  lineHeight: 1,
                  color: dark ? theme.light : theme.dark,
                }}
              >
                {square[1]}
              </span>
            );
          })}
        </div>
      ) : null}

      <div ref={fxLayerRef} className="pointer-events-none absolute inset-0 z-10" />

      {status === "checkmate" ? (
        <div key={fen} className="board-flash pointer-events-none absolute inset-0 z-10" />
      ) : null}

      {promotion && promotionLayout ? (
        <div className="absolute inset-0 z-20" data-board-ui>
          <div
            className="absolute inset-0"
            onPointerDown={(event) => {
              if (event.target === event.currentTarget) setPromotion(null);
            }}
          />
          <div
            role="dialog"
            aria-label={labels.promotionTitle}
            className="absolute flex h-[50%] w-[12.5%] flex-col overflow-hidden rounded-md border border-border bg-bg-1 shadow-[var(--shadow-2)]"
            style={{ left: promotionLayout.left, top: promotionLayout.top }}
          >
            {(["q", "r", "b", "n"] as const).map((pieceType: PieceSymbol) => (
              <button
                key={pieceType}
                type="button"
                aria-label={labels.promotion[pieceType as "q" | "r" | "b" | "n"]}
                className="flex flex-1 cursor-pointer items-center justify-center hover:bg-bg-2 focus-visible:bg-bg-3 focus-visible:outline-none"
                onClick={() => {
                  const choice = promotion;
                  setPromotion(null);
                  commitMove(choice.from, choice.to, pieceType);
                }}
              >
                <Piece type={pieceType} color={promotion.color} set={settings.pieceSetId} />
              </button>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
