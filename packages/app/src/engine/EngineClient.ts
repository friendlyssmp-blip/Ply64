import { parseBestMove, parseUciInfo, type CandidateLine, type UciInfo } from "@ply64/core";

export interface EngineSettings {
  skill: number;
  limitStrength: boolean;
  elo?: number;
  multiPv: number;
}

export interface SearchRequest extends EngineSettings {
  fen: string;
  depth?: number;
  movetimeMs?: number;
}

export interface SearchResult {
  best: string | null;
  candidates: CandidateLine[];
}

export type EngineStatus = "idle" | "loading" | "ready" | "failed";

const ENGINE_FILE = "engine/stockfish-19-lite-single.js";
const LOAD_TIMEOUT_MS = 25_000;
const READY_TIMEOUT_MS = 4_000;
const STOP_GRACE_MS = 2_000;
const SEARCH_EXTRA_TIMEOUT_MS = 8_000;

function engineWorkerUrl(): string {
  return new URL(ENGINE_FILE, document.baseURI).href;
}

interface ActiveSearch {
  candidates: Map<number, CandidateLine>;
  candidateDepths: Map<number, number>;
  resolve: (result: SearchResult) => void;
  reject: (error: Error) => void;
  hardTimer: number;
  stopTimer: number | null;
  finished: boolean;
}

interface LineWaiter {
  line: "uciok" | "readyok";
  resolve: () => void;
  timer: number;
}

/**
 * Thin UCI client over a Web Worker running Stockfish (lite,
 * single-threaded WASM). Commands go through a queue; a search can be
 * cancelled with `stop`; every wait has a safety timeout.
 */
export class EngineClient {
  private worker: Worker | null = null;
  private queue: string[] = [];
  private ready = false;
  private loading: Promise<void> | null = null;
  private active: ActiveSearch | null = null;
  private waiters: LineWaiter[] = [];

  get isReady(): boolean {
    return this.ready;
  }

  /** Creates the worker and completes the UCI handshake. Safe to call twice. */
  async load(): Promise<void> {
    if (this.ready && this.worker) return;
    if (!this.loading) {
      this.loading = this.bringUp().finally(() => {
        this.loading = null;
      });
    }
    return this.loading;
  }

  private bringUp(): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      let settled = false;
      const timeout = window.setTimeout(() => {
        fail(new Error("The chess engine took too long to load."));
      }, LOAD_TIMEOUT_MS);
      const fail = (error: Error) => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timeout);
        this.reset();
        reject(error);
      };
      try {
        const worker = new Worker(engineWorkerUrl());
        this.worker = worker;
        worker.onmessage = (event: MessageEvent<unknown>) => {
          this.handleLine(String(event.data));
        };
        worker.onerror = () => {
          fail(new Error("The chess engine could not start."));
        };
      } catch {
        fail(new Error("The chess engine could not start."));
        return;
      }

      this.waitFor("uciok", READY_TIMEOUT_MS)
        .then(() => {
          this.post("isready");
          return this.waitFor("readyok", READY_TIMEOUT_MS);
        })
        .then(() => {
          if (settled) return;
          settled = true;
          window.clearTimeout(timeout);
          this.ready = true;
          this.flush();
          resolve();
        })
        .catch((error: unknown) => {
          fail(error instanceof Error ? error : new Error("The chess engine is not available."));
        });

      this.emit("uci");
    });
  }

  private waitFor(line: "uciok" | "readyok", timeoutMs: number): Promise<void> {
    return new Promise<void>((resolve, reject) => {
      const waiter: LineWaiter = {
        line,
        resolve,
        timer: window.setTimeout(() => {
          this.waiters = this.waiters.filter((item) => item !== waiter);
          reject(new Error("The chess engine did not answer in time."));
        }, timeoutMs),
      };
      this.waiters.push(waiter);
    });
  }

  private handleLine(raw: string): void {
    const line = raw.trim();
    if (line === "uciok" || line === "readyok") {
      const index = this.waiters.findIndex((waiter) => waiter.line === line);
      if (index >= 0) {
        const [waiter] = this.waiters.splice(index, 1);
        if (waiter) {
          window.clearTimeout(waiter.timer);
          waiter.resolve();
        }
      }
      return;
    }
    if (line.startsWith("bestmove")) {
      const parsed = parseBestMove(line);
      this.finishSearch(parsed?.best ?? null);
      return;
    }
    const info = parseUciInfo(line);
    if (info && this.active) this.collectInfo(info);
  }

  private collectInfo(info: UciInfo): void {
    const search = this.active;
    if (!search) return;
    const move = info.pv?.[0];
    if (!move) return;
    const index = info.multipv ?? 1;
    const depth = info.depth ?? 0;
    const previousDepth = search.candidateDepths.get(index);
    if (previousDepth !== undefined && depth < previousDepth) return;
    search.candidateDepths.set(index, depth);
    search.candidates.set(index, { uci: move, score: info.score ?? null, multipv: index });
  }

  private finishSearch(best: string | null): void {
    const search = this.active;
    if (!search || search.finished) return;
    search.finished = true;
    this.active = null;
    window.clearTimeout(search.hardTimer);
    if (search.stopTimer !== null) window.clearTimeout(search.stopTimer);
    const candidates = [...search.candidates.values()].sort((a, b) => a.multipv - b.multipv);
    search.resolve({ best: best ?? candidates[0]?.uci ?? null, candidates });
  }

  private emit(command: string): void {
    this.queue.push(command);
    this.flush();
  }

  private flush(): void {
    const worker = this.worker;
    if (!worker) return;
    while (this.queue.length > 0) {
      const command = this.queue.shift();
      if (command !== undefined) worker.postMessage(command);
    }
  }

  private post(command: string): void {
    this.emit(command);
  }

  private applyOptions(settings: EngineSettings): void {
    this.post(`setoption name Skill Level value ${settings.skill}`);
    this.post(`setoption name UCI_LimitStrength value ${settings.limitStrength ? "true" : "false"}`);
    if (settings.limitStrength && settings.elo !== undefined) {
      this.post(`setoption name UCI_Elo value ${settings.elo}`);
    }
    this.post(`setoption name MultiPV value ${settings.multiPv}`);
  }

  /** Starts a new game (clears the engine's game state). */
  newGame(): void {
    if (!this.ready) return;
    this.post("ucinewgame");
    this.post("isready");
  }

  /** Runs a search for the position and resolves with the MultiPV candidates. */
  async search(request: SearchRequest): Promise<SearchResult> {
    await this.load();
    if (this.active) this.cancel();
    this.applyOptions(request);
    this.post(`position fen ${request.fen}`);

    return new Promise<SearchResult>((resolve, reject) => {
      const budget =
        request.movetimeMs !== undefined
          ? request.movetimeMs + SEARCH_EXTRA_TIMEOUT_MS
          : Math.max(6_000, (request.depth ?? 6) * 2_000);
      const search: ActiveSearch = {
        candidates: new Map(),
        candidateDepths: new Map(),
        resolve,
        reject,
        hardTimer: window.setTimeout(() => {
          this.abort(new Error("The chess engine did not answer in time."));
        }, budget),
        stopTimer: null,
        finished: false,
      };
      this.active = search;
      this.post(
        request.movetimeMs !== undefined ? `go movetime ${request.movetimeMs}` : `go depth ${request.depth ?? 6}`,
      );
    });
  }

  /** Sends `stop`; the pending search resolves (or rejects) when the engine answers. */
  cancel(): void {
    const search = this.active;
    if (!search || search.finished) return;
    this.post("stop");
    if (search.stopTimer === null) {
      search.stopTimer = window.setTimeout(() => {
        this.abort(new Error("The chess engine stopped answering."));
      }, STOP_GRACE_MS);
    }
  }

  private abort(error: Error): void {
    const search = this.active;
    if (!search || search.finished) return;
    search.finished = true;
    this.active = null;
    window.clearTimeout(search.hardTimer);
    if (search.stopTimer !== null) window.clearTimeout(search.stopTimer);
    this.reset();
    search.reject(error);
  }

  /** Terminates the worker and frees the memory. */
  dispose(): void {
    this.reset();
  }

  private reset(): void {
    for (const waiter of this.waiters) window.clearTimeout(waiter.timer);
    this.waiters = [];
    this.queue = [];
    this.ready = false;
    const worker = this.worker;
    this.worker = null;
    if (worker) {
      try {
        worker.terminate();
      } catch {
        // The worker may already be gone.
      }
    }
    const search = this.active;
    this.active = null;
    if (search && !search.finished) {
      search.finished = true;
      window.clearTimeout(search.hardTimer);
      if (search.stopTimer !== null) window.clearTimeout(search.stopTimer);
      search.reject(new Error("The chess engine is not available."));
    }
  }
}
