// Splits SPEC.md into one file per section under docs/spec/.
// Usage: node scripts/split-spec.mjs
import { mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const specPath = join(root, "SPEC.md");
const outDir = join(root, "docs", "spec");

const SLUGS = [
  "read-this-first",
  "product-vision",
  "hard-rules",
  "project-facts",
  "architecture",
  "secrets-policy",
  "design-system",
  "accounts-security",
  "engine-bots",
  "online-competition",
  "friends-duels",
  "profile",
  "board-performance",
  "windows-desktop",
  "web-netlify",
  "puzzles-learning",
  "data-model",
  "quality-testing",
  "licenses",
  "free-tier-limits",
  "build-phases",
  "kickoff-prompt",
];

const text = readFileSync(specPath, "utf8").replace(/\r\n/g, "\n");
const lines = text.split("\n");

/** @type {{ num: number, title: string, body: string[] }[]} */
const sections = [];
let current = null;

for (const line of lines) {
  const match = /^\[SECTION (\d+)\] (.+)$/.exec(line);
  if (match) {
    current = { num: Number(match[1]), title: match[2].trim(), body: [] };
    sections.push(current);
    continue;
  }
  if (current) current.body.push(line);
}

if (sections.length !== SLUGS.length) {
  throw new Error(`Expected ${SLUGS.length} sections, found ${sections.length}`);
}

mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  if (name.endsWith(".md")) unlinkSync(join(outDir, name));
}

const index = [
  "# Ply64 spec sections",
  "",
  "These files are generated from `SPEC.md` by `node scripts/split-spec.mjs`.",
  "Do not edit them by hand. Edit `SPEC.md` and run the script again.",
  "",
  "| File | Section |",
  "| --- | --- |",
];

for (const section of sections) {
  const num = String(section.num).padStart(2, "0");
  const slug = SLUGS[section.num];
  const fileName = `${num}-${slug}.md`;
  const header = `# Section ${section.num}: ${section.title}`;
  const body = section.body.join("\n").trimEnd();
  writeFileSync(join(outDir, fileName), `${header}\n\n${body}\n`, "utf8");
  index.push(`| [${fileName}](${fileName}) | Section ${section.num}: ${section.title} |`);
}

writeFileSync(join(outDir, "README.md"), `${index.join("\n")}\n`, "utf8");
console.log(`Wrote ${sections.length} section files to docs/spec/`);
