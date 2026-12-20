import {
  app,
  BrowserWindow,
  ipcMain,
  Menu,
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

interface WindowState {
  x?: number;
  y?: number;
  width: number;
  height: number;
  isMaximized: boolean;
}

const DEFAULT_WINDOW_STATE: WindowState = { width: 1280, height: 840, isMaximized: false };

let mainWindow: BrowserWindow | null = null;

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
  return url.startsWith("file://");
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
    void win.loadFile(path.join(__dirname, "../../web/dist/index.html"));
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
}

app.setName("Ply64");
app.setAppUserModelId(APP_ID);

const hasSingleInstanceLock = app.requestSingleInstanceLock();

if (!hasSingleInstanceLock) {
  app.quit();
} else {
  app.on("second-instance", () => {
    const win = mainWindow;
    if (!win) return;
    if (win.isMinimized()) win.restore();
    win.show();
    win.focus();
  });

  void app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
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
