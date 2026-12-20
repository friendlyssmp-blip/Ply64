import { fileURLToPath } from "node:url";
import { defineConfig, loadEnv, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

const envDir = fileURLToPath(new URL("../../", import.meta.url));

function supabaseOrigins(env: Record<string, string>): { http: string; ws: string } {
  try {
    const url = new URL(env.VITE_SUPABASE_URL ?? "");
    if (url.protocol !== "https:" && url.protocol !== "http:") return { http: "", ws: "" };
    return { http: url.origin, ws: url.origin.replace(/^http/, "ws") };
  } catch {
    return { http: "", ws: "" };
  }
}

function buildCsp(env: Record<string, string>): string {
  const supabase = supabaseOrigins(env);
  const connect = [
    "'self'",
    "https://api.pwnedpasswords.com",
    "https://challenges.cloudflare.com",
    supabase.http,
    supabase.ws,
  ]
    .filter(Boolean)
    .join(" ");
  return [
    "default-src 'self'",
    // 'wasm-unsafe-eval' lets the Stockfish WebAssembly module run in the engine worker.
    "script-src 'self' 'wasm-unsafe-eval' https://challenges.cloudflare.com",
    "worker-src 'self'",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self' data:",
    `connect-src ${connect}`,
    "frame-src https://challenges.cloudflare.com",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
  ].join("; ");
}

/** Injects the strict CSP meta tag into the production build only. */
function cspPlugin(env: Record<string, string>): Plugin {
  return {
    name: "ply64-csp",
    apply: "build",
    transformIndexHtml() {
      return [
        {
          tag: "meta",
          attrs: {
            "http-equiv": "Content-Security-Policy",
            content: buildCsp(env),
          },
          injectTo: "head-prepend",
        },
      ];
    },
  };
}

export default defineConfig(({ mode }) => {
  // Environment values live in the repository root (.env.local), shared by web and desktop.
  const env = loadEnv(mode, envDir, "VITE_");
  return {
    // Relative base so the same build works from file:// in Electron and from any web path.
    base: "./",
    envDir,
    plugins: [react(), tailwindcss(), cspPlugin(env)],
    server: {
      host: "127.0.0.1",
      port: 5173,
      strictPort: true,
    },
    build: {
      target: "es2022",
      sourcemap: false,
    },
  };
});
