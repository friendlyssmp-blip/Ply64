// Builds packages/app/src/data/openingBook.json from the CC0
// lichess-org/chess-openings data set (a.tsv to e.tsv).
//
// Usage:
//   node scripts/build-opening-book.mjs            (downloads from GitHub)
//   node scripts/build-opening-book.mjs <dir>      (uses local a.tsv..e.tsv)
import { readFile, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { Chess } from "chess.js";

const SOURCE_BASE = "https://raw.githubusercontent.com/lichess-org/chess-openings/master";
const FILES = ["a.tsv", "b.tsv", "c.tsv", "d.tsv", "e.tsv"];
const MAX_PLIES = 12;
const OUTPUT = new URL("../packages/app/src/data/openingBook.json", import.meta.url);

const localDir = process.argv[2];

async function loadTsv(name) {
  if (localDir) return readFile(join(localDir, name), "utf8");
  const response = await fetch(`${SOURCE_BASE}/${name}`);
  if (!response.ok) throw new Error(`Failed to download ${name}: HTTP ${response.status}`);
  return response.text();
}

function pgnToUci(pgn) {
  const game = new Chess();
  const tokens = pgn.replace(/\{[^}]*\}/g, " ").trim().split(/\s+/);
  const moves = [];
  for (const token of tokens) {
    if (/^\d+\.+$/.test(token) || token === "1-0" || token === "0-1" || token === "1/2-1/2" || token === "*") {
      continue;
    }
    if (moves.length >= MAX_PLIES) break;
    const move = game.move(token);
    if (!move) break;
    moves.push(`${move.from}${move.to}${move.promotion ?? ""}`);
  }
  return moves.join(" ");
}

const lines = new Set();
for (const name of FILES) {
  const text = await loadTsv(name);
  const rows = text.split(/\r?\n/).filter((row) => row.length > 0);
  rows.shift(); // header row
  for (const row of rows) {
    const columns = row.split("\t");
    const pgn = columns[2];
    if (!pgn) continue;
    const uci = pgnToUci(pgn);
    if (uci.split(" ").length >= 2) lines.add(uci);
  }
}

const sorted = [...lines].sort();
const book = {
  source: "https://github.com/lichess-org/chess-openings",
  license: "CC0-1.0",
  maxPlies: MAX_PLIES,
  lines: sorted,
};

await writeFile(OUTPUT, JSON.stringify(book), "utf8");
console.log(`Wrote ${sorted.length} opening lines (${Buffer.byteLength(JSON.stringify(book))} bytes).`);
