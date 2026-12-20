import js from "@eslint/js";
import tseslint from "typescript-eslint";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";

export default tseslint.config(
  {
    ignores: [
      "**/dist/**",
      "**/release/**",
      "**/coverage/**",
      "**/node_modules/**",
      "docs/**",
      "apps/desktop/dist/**",
      "apps/web/dist/**",
      // Vendored third-party engine build, copied as-is from the stockfish npm package.
      "apps/web/public/engine/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{ts,tsx}"],
    plugins: { "react-hooks": reactHooks },
    rules: reactHooks.configs.recommended.rules,
    languageOptions: {
      globals: { ...globals.browser },
    },
  },
  {
    files: ["apps/desktop/src/**/*.ts", "apps/web/vite.config.ts"],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    files: ["**/*.mjs"],
    languageOptions: {
      globals: { ...globals.node },
    },
  },
  {
    // The board animation layer is intentionally imperative: it mutates piece
    // nodes and its pooled effect state through refs from one
    // requestAnimationFrame loop, outside React renders. The React Compiler
    // style rules below describe declarative render code and do not apply to
    // this single hot-path file. Rules of Hooks stay enabled.
    files: ["packages/app/src/board/BoardView.tsx"],
    rules: {
      "react-hooks/refs": "off",
      "react-hooks/purity": "off",
      "react-hooks/immutability": "off",
      "react-hooks/globals": "off",
      "react-hooks/set-state-in-effect": "off",
      "react-hooks/exhaustive-deps": "off",
    },
  },
);
