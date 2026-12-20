import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./index.css";
import { App, captureAuthCallbackFromUrl } from "@ply64/app";

// Read auth callbacks (e-mail links, OAuth) before the hash router starts.
captureAuthCallbackFromUrl();

const container = document.getElementById("root");
if (!container) throw new Error("Root element not found");

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
