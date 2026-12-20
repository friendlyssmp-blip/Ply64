import { useEffect, useRef, useState } from "react";
import { turnstileSiteKey } from "../../services/supabase";
import { en } from "../../strings/en";

interface TurnstileApi {
  render(
    element: HTMLElement,
    options: {
      sitekey: string;
      theme?: "dark" | "light" | "auto";
      callback: (token: string) => void;
      "expired-callback"?: () => void;
      "error-callback"?: () => void;
    },
  ): string;
  remove(widgetId: string): void;
}

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const SCRIPT_ID = "ply64-turnstile-script";
let scriptPromise: Promise<TurnstileApi> | null = null;

function loadTurnstile(): Promise<TurnstileApi> {
  if (typeof window === "undefined") return Promise.reject(new Error("no window"));
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (scriptPromise) return scriptPromise;
  scriptPromise = new Promise<TurnstileApi>((resolve, reject) => {
    let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener(
      "load",
      () => {
        if (window.turnstile) resolve(window.turnstile);
        else reject(new Error("turnstile missing"));
      },
      { once: true },
    );
    script.addEventListener("error", () => reject(new Error("turnstile failed")), { once: true });
  });
  return scriptPromise;
}

export interface TurnstileWidgetProps {
  onToken: (token: string | null) => void;
}

/**
 * Cloudflare Turnstile widget. Renders only when VITE_TURNSTILE_SITE_KEY is set.
 * The token is passed to Supabase Auth as captchaToken.
 */
export function TurnstileWidget({ onToken }: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onTokenRef = useRef(onToken);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">(
    turnstileSiteKey ? "loading" : "ready",
  );

  useEffect(() => {
    onTokenRef.current = onToken;
  }, [onToken]);

  useEffect(() => {
    if (!turnstileSiteKey) return;
    const element = containerRef.current;
    if (!element) return;
    let cancelled = false;
    let widgetId: string | null = null;

    loadTurnstile()
      .then((api) => {
        if (cancelled) return;
        widgetId = api.render(element, {
          sitekey: turnstileSiteKey,
          theme: "auto",
          callback: (token) => {
            onTokenRef.current(token);
            setStatus("ready");
          },
          "expired-callback": () => onTokenRef.current(null),
          "error-callback": () => {
            onTokenRef.current(null);
            setStatus("failed");
          },
        });
        setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) {
          setStatus("failed");
          onTokenRef.current(null);
        }
      });

    return () => {
      cancelled = true;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
      onTokenRef.current(null);
    };
  }, []);

  if (!turnstileSiteKey) return null;

  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-sm font-semibold text-text-2">{en.auth.turnstile.label}</span>
      <div ref={containerRef} />
      {status === "loading" ? (
        <p className="text-xs text-text-2">{en.auth.turnstile.loading}</p>
      ) : null}
      {status === "failed" ? (
        <p className="text-xs text-danger" role="alert">
          {en.auth.turnstile.failed}
        </p>
      ) : null}
    </div>
  );
}
