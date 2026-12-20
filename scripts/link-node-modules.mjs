// Moves node_modules out of the synced workspace and links it back with a
// directory junction. npm install replaces the junction with a real folder,
// so run this again after installing packages.
import { existsSync, lstatSync, mkdirSync, renameSync, rmSync, symlinkSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const linkPath = join(root, "node_modules");
const target = resolve(
  process.env.PLY64_NODE_MODULES_TARGET ?? "C:/Dev/ply64-build/node_modules",
);

if (process.platform !== "win32") {
  console.log("This helper is for Windows only. No change made.");
  process.exit(0);
}

if (!existsSync(linkPath)) {
  console.error("node_modules not found. Run npm install first.");
  process.exit(1);
}

if (lstatSync(linkPath).isSymbolicLink()) {
  console.log(`node_modules is already a link to ${target}.`);
  process.exit(0);
}

mkdirSync(dirname(target), { recursive: true });
if (existsSync(target)) rmSync(target, { recursive: true, force: true });
renameSync(linkPath, target);
symlinkSync(target, linkPath, "junction");
console.log(`Moved node_modules to ${target} and linked it back.`);
