import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
  protocol,
  screen,
  shell,
  type IpcMainEvent,
  type IpcMainInvokeEvent,
} from "electron";
import fs from "node:fs";
import path from "node:path";

const devServerUrl = process.env.VITE_DEV_SERVER_URL;
const isDev = typeof devServerUrl === "string" && devServerUrl.length > 0;

const APP_ID = "com.ply64.app";
const MIN_WIDTH = 960;
const MIN_HEIGHT = 640;

// Deep link used by OAuth and e-mail links: ply64://auth/callback?code=...
const AUTH_PROTOCOL = "ply64";
const AUTH_CALLBACK_PREFIX = `${AUTH_PROTOCOL}://auth/callback`;

// Production pages are served from a private app:// origin instead of file://.
// A real origin lets the Web Worker and WebAssembly engine load under the
// strict CSP and keeps the same behaviour as the web build.
const APP_SCHEME = "app";
const APP_HOST = "ply64";
const APP_ORIGIN = `${APP_SCHEME}://${APP_HOST}`;
const WEB_DIST = path.join(__dirname, "../../web/dist");
const MIME_TYPES: Record<string, string> = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".mjs": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff": "font/woff",
  ".woff2": "font/woff2",
  ".wasm": "application/wasm",
  ".txt": "text/plain; charset=utf-8",
  ".webmanifest": "application/manifest+json",
};

protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: { standard: true, secure: true, supportFetchAPI: true, stream: true },
  },
]);

interface WindowState {
  x?: number;
  y?: number;
  width: number;
  height: number;
  isMaximized: boolean;
}

const DEFAULT_WINDOW_STATE: WindowState = { width: 1280, height: 840, isMaximized: false };

let mainWindow: BrowserWindow | null = null;
let pendingAuthCallback: string | null = null;

function findAuthCallback(argv: readonly string[]): string | null {
  return argv.find((arg) => arg.startsWith(AUTH_CALLBACK_PREFIX)) ?? null;
}

/** Forwards a deep link URL to the renderer, or keeps it until the page asks. */
function handleAuthCallback(url: string | null): void {
  if (!url) return;
  const win = mainWindow;
  if (win && !win.isDestroyed() && !win.webContents.isLoading()) {
    win.webContents.send("auth:callback", url);
    return;
  }
  pendingAuthCallback = url;
}

function registerAuthProtocol(): void {
  try {
    if (process.defaultApp && process.argv.length >= 2) {
      app.setAsDefaultProtocolClient(AUTH_PROTOCOL, process.execPath, [
        path.resolve(process.argv[1] ?? "."),
      ]);
    } else {
      app.setAsDefaultProtocolClient(AUTH_PROTOCOL);
    }
  } catch {
    // Protocol registration is best effort (for example on locked-down systems).
  }
}

function windowStatePath(): string {
  return path.join(app.getPath("userData"), "window-state.json");
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isBoundsVisible(bounds: { x: number; y: number; width: number; height: number }): boolean {
  return screen.getAllDisplays().some((display) => {
    const area = display.workArea;
    const overlapX =
      Math.min(bounds.x + bounds.width, area.x + area.width) - Math.max(bounds.x, area.x);
    const overlapY =
      Math.min(bounds.y + bounds.height, area.y + area.height) - Math.max(bounds.y, area.y);
    return overlapX >= 120 && overlapY >= 80;
  });
}

function loadWindowState(): WindowState {
  try {
    const parsed: unknown = JSON.parse(fs.readFileSync(windowStatePath(), "utf8"));
    if (typeof parsed !== "object" || parsed === null) return DEFAULT_WINDOW_STATE;
    const record = parsed as Record<string, unknown>;

    const width = isFiniteNumber(record.width)
      ? Math.max(MIN_WIDTH, Math.round(record.width))
      : DEFAULT_WINDOW_STATE.width;
    const height = isFiniteNumber(record.height)
      ? Math.max(MIN_HEIGHT, Math.round(record.height))
      : DEFAULT_WINDOW_STATE.height;

    const state: WindowState = { width, height, isMaximized: record.isMaximized === true };

    if (isFiniteNumber(record.x) && isFiniteNumber(record.y)) {
      const bounds = { x: Math.round(record.x), y: Math.round(record.y), width, height };
      if (isBoundsVisible(bounds)) {
        state.x = bounds.x;
        state.y = bounds.y;
      }
    }
    return state;
  } catch {
    return DEFAULT_WINDOW_STATE;
  }
}

function saveWindowState(win: BrowserWindow): void {
  try {
    const bounds = win.getNormalBounds();
    const state: WindowState = {
      x: bounds.x,
      y: bounds.y,
      width: bounds.width,
      height: bounds.height,
      isMaximized: win.isMaximized(),
    };
    fs.mkdirSync(path.dirname(windowStatePath()), { recursive: true });
    fs.writeFileSync(windowStatePath(), JSON.stringify(state), "utf8");
  } catch {
    // Window state is a convenience. Never block closing.
  }
}

function isAllowedUrl(url: string): boolean {
  if (isDev) return url.startsWith(devServerUrl);
  return url.startsWith(`${APP_ORIGIN}/`);
}

/** Serves the built web app from app://ply64/. Unknown paths return 404. */
function registerAppProtocol(): void {
  const root = path.normalize(WEB_DIST);
  protocol.handle(APP_SCHEME, async (request) => {
    try {
      const url = new URL(request.url);
      if (url.host !== APP_HOST) return new Response("Not found", { status: 404 });
      const relative = decodeURIComponent(url.pathname).replace(/^\/+/, "") || "index.html";
      const filePath = path.normalize(path.join(WEB_DIST, relative));
      if (filePath !== root && !filePath.startsWith(root + path.sep)) {
        return new Response("Not found", { status: 404 });
      }
      const data = await fs.promises.readFile(filePath);
      const type = MIME_TYPES[path.extname(filePath).toLowerCase()] ?? "application/octet-stream";
      return new Response(new Uint8Array(data), { headers: { "content-type": type } });
    } catch {
      return new Response("Not found", { status: 404 });
    }
  });
}

function openExternalIfWeb(url: string): void {
  if (url.startsWith("https://") || url.startsWith("http://")) {
    void shell.openExternal(url);
  }
}

function createWindow(): void {
  const state = loadWindowState();
  const win = new BrowserWindow({
    ...(state.x !== undefined && state.y !== undefined ? { x: state.x, y: state.y } : {}),
    width: state.width,
    height: state.height,
    minWidth: MIN_WIDTH,
    minHeight: MIN_HEIGHT,
    show: false,
    frame: false,
    backgroundColor: "#211f1c",
    title: "Ply64",
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: false,
    },
  });
  mainWindow = win;

  let saveTimer: ReturnType<typeof setTimeout> | undefined;
  const scheduleSave = () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(() => {
      if (!win.isDestroyed()) saveWindowState(win);
    }, 300);
  };

  win.once("ready-to-show", () => {
    if (state.isMaximized) win.maximize();
    win.show();
  });

  win.on("resize", scheduleSave);
  win.on("move", scheduleSave);
  win.on("maximize", () => win.webContents.send("window:maximized", true));
  win.on("unmaximize", () => win.webContents.send("window:maximized", false));
  win.on("close", () => {
    if (saveTimer) clearTimeout(saveTimer);
    saveWindowState(win);
  });
  win.on("closed", () => {
    mainWindow = null;
  });

  // Security: no new Electron windows, no navigation away from the app.
  win.webContents.setWindowOpenHandler(({ url }) => {
    openExternalIfWeb(url);
    return { action: "deny" };
  });
  win.webContents.on("will-navigate", (event, url) => {
    if (isAllowedUrl(url)) return;
    event.preventDefault();
    openExternalIfWeb(url);
  });

  if (devServerUrl) {
    void win.loadURL(devServerUrl);
    if (process.env.PLY64_DEVTOOLS === "1") win.webContents.openDevTools({ mode: "detach" });
  } else {
    void win.loadURL(`${APP_ORIGIN}/index.html`);
  }
}

function isTrustedSender(event: IpcMainEvent | IpcMainInvokeEvent): boolean {
  const win = mainWindow;
  if (!win || win.isDestroyed()) return false;
  if (event.sender !== win.webContents) return false;
  const frame = event.senderFrame;
  if (!frame) return false;
  return isAllowedUrl(frame.url);
}

function registerIpc(): void {
  ipcMain.on("window:minimize", (event) => {
    if (!isTrustedSender(event)) return;
    mainWindow?.minimize();
  });
  ipcMain.on("window:toggle-maximize", (event) => {
    if (!isTrustedSender(event)) return;
    const win = mainWindow;
    if (!win) return;
    if (win.isMaximized()) win.unmaximize();
    else win.maximize();
  });
  ipcMain.on("window:close", (event) => {
    if (!isTrustedSender(event)) return;
    mainWindow?.close();
  });
  ipcMain.handle("window:is-maximized", (event) => {
    if (!isTrustedSender(event)) return false;
    return mainWindow?.isMaximized() ?? false;
  });
  ipcMain.handle("app:get-info", (event) => {
    if (!isTrustedSender(event)) return { version: "", electron: "" };
    return { version: app.getVersion(), electron: process.versions.electron };
  });
  ipcMain.handle("auth:get-initial-callback", (event) => {
    if (!isTrustedSender(event)) return null;
    const url = pendingAuthCallback;
    pendingAuthCallback = null;
    return url;
  });
}

app.setName("Ply64");
app.setAppUserModelId(APP_ID);

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", (_event, argv) => {
    handleAuthCallback(findAuthCallback(argv));
    const win = mainWindow;
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  });

  app.on("open-url", (event, url) => {
    event.preventDefault();
    handleAuthCallback(url.startsWith(AUTH_CALLBACK_PREFIX) ? url : null);
  });

  // Windows and Linux pass the deep link as an argument on launch.
  pendingAuthCallback = findAuthCallback(process.argv);
  registerAuthProtocol();

  void app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    if (!isDev) registerAppProtocol();
    registerIpc();
    createWindow();

    app.on("activate", () => {
      if (BrowserWindow.getAllWindows().length === 0) createWindow();
    });
  });

  app.on("window-all-closed", () => {
    if (process.platform !== "darwin") app.quit();
  });
}
