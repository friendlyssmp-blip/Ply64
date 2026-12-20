export interface DesktopAppInfo {
  version: string;
  electron: string;
}

/**
 * API exposed by the Electron preload script through contextBridge.
 * The web build has no window.ply64 object.
 */
export interface DesktopBridge {
  readonly platform: "desktop";
  minimize(): void;
  toggleMaximize(): void;
  close(): void;
  isMaximized(): Promise<boolean>;
  getAppInfo(): Promise<DesktopAppInfo>;
  onMaximizeChange(callback: (maximized: boolean) => void): () => void;
  /** ply64:// deep link URL passed when the app was launched, if any. */
  getInitialAuthCallback(): Promise<string | null>;
  /** Receives ply64://auth/callback URLs while the app runs. */
  onAuthCallback(callback: (url: string) => void): () => void;
}

declare global {
  interface Window {
    ply64?: DesktopBridge;
  }
}

export function getDesktopBridge(): DesktopBridge | null {
  if (typeof window === "undefined") return null;
  const bridge = window.ply64;
  return bridge && bridge.platform === "desktop" ? bridge : null;
}

export function isDesktop(): boolean {
  return getDesktopBridge() !== null;
}
