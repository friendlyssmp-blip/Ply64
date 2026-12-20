import { useEffect, useState } from "react";
import { Copy, Minus, Square, X } from "lucide-react";
import { Logo } from "@ply64/ui";
import { getDesktopBridge } from "../../platform";
import { en } from "../../strings/en";

const CONTROL_CLASS =
  "inline-flex h-full w-11 cursor-pointer items-center justify-center text-text-2 transition-colors duration-[var(--duration-fast)] hover:bg-bg-2 hover:text-text-1 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent";

/** Custom Windows title bar. Renders only inside the Electron shell. */
export function TitleBar() {
  const bridge = getDesktopBridge();
  const [maximized, setMaximized] = useState(false);

  useEffect(() => {
    if (!bridge) return;
    let active = true;
    bridge
      .isMaximized()
      .then((value) => {
        if (active) setMaximized(value);
      })
      .catch(() => {
        // Keep the default state when the window is already gone.
      });
    const unsubscribe = bridge.onMaximizeChange(setMaximized);
    return () => {
      active = false;
      unsubscribe();
    };
  }, [bridge]);

  if (!bridge) return null;

  return (
    <header className="app-drag flex h-9 shrink-0 items-center justify-between border-b border-border bg-bg-1 pl-3 select-none">
      <div className="flex items-center gap-2">
        <Logo size={18} />
        <span className="text-xs font-semibold text-text-2">{en.appName}</span>
      </div>
      <div className="app-no-drag flex h-full">
        <button
          type="button"
          aria-label={en.titleBar.minimize}
          title={en.titleBar.minimize}
          onClick={() => bridge.minimize()}
          className={CONTROL_CLASS}
        >
          <Minus size={16} aria-hidden="true" />
        </button>
        <button
          type="button"
          aria-label={maximized ? en.titleBar.restore : en.titleBar.maximize}
          title={maximized ? en.titleBar.restore : en.titleBar.maximize}
          onClick={() => bridge.toggleMaximize()}
          className={CONTROL_CLASS}
        >
          {maximized ? (
            <Copy size={13} aria-hidden="true" />
          ) : (
            <Square size={13} aria-hidden="true" />
          )}
        </button>
        <button
          type="button"
          aria-label={en.titleBar.close}
          title={en.titleBar.close}
          onClick={() => bridge.close()}
          className={`${CONTROL_CLASS} hover:bg-danger hover:text-white`}
        >
          <X size={17} aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}
