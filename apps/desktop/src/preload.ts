import { contextBridge, ipcRenderer, type IpcRendererEvent } from "electron";

const bridge = {
  platform: "desktop" as const,
  minimize: () => ipcRenderer.send("window:minimize"),
  toggleMaximize: () => ipcRenderer.send("window:toggle-maximize"),
  close: () => ipcRenderer.send("window:close"),
  isMaximized: (): Promise<boolean> => ipcRenderer.invoke("window:is-maximized") as Promise<boolean>,
  getAppInfo: (): Promise<{ version: string; electron: string }> =>
    ipcRenderer.invoke("app:get-info") as Promise<{ version: string; electron: string }>,
  onMaximizeChange: (callback: (maximized: boolean) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, maximized: boolean) => callback(maximized);
    ipcRenderer.on("window:maximized", listener);
    return () => {
      ipcRenderer.removeListener("window:maximized", listener);
    };
  },
  getInitialAuthCallback: (): Promise<string | null> =>
    ipcRenderer.invoke("auth:get-initial-callback") as Promise<string | null>,
  onAuthCallback: (callback: (url: string) => void): (() => void) => {
    const listener = (_event: IpcRendererEvent, url: string) => callback(url);
    ipcRenderer.on("auth:callback", listener);
    return () => {
      ipcRenderer.removeListener("auth:callback", listener);
    };
  },
};

contextBridge.exposeInMainWorld("ply64", bridge);
