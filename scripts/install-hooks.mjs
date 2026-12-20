// Points Git at the repository hooks folder (.githooks).
// Usage: npm run hooks:install
import { execFileSync } from "node:child_process";

execFileSync("git", ["config", "core.hooksPath", ".githooks"], { stdio: "inherit" });
console.log("Git hooks installed from .githooks");
