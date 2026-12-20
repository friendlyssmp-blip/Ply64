// Applies supabase/migrations/*.sql to the hosted Supabase project and sets
// the auth options Phase 4 needs. Needs SUPABASE_ACCESS_TOKEN (a personal
// access token) in the environment or in .env.local. No secret is printed.
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");

function loadEnvFile() {
  const file = join(root, ".env.local");
  if (!existsSync(file)) return {};
  const env = {};
  for (const line of readFileSync(file, "utf8").split(/\r?\n/)) {
    const match = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/.exec(line);
    if (!match) continue;
    let value = match[2].trim();
    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }
    env[match[1]] = value;
  }
  return env;
}

function readCliToken() {
  // Token saved by `npx supabase login` on this machine.
  try {
    return readFileSync(join(homedir(), ".supabase", "access-token"), "utf8").trim();
  } catch {
    return "";
  }
}

const env = { ...loadEnvFile(), ...process.env };
const token = env.SUPABASE_ACCESS_TOKEN?.trim() || readCliToken();
const supabaseUrl = env.VITE_SUPABASE_URL?.trim();

if (!token || !supabaseUrl) {
  console.error(
    "Missing admin access: run `npx supabase login` in a terminal, or add SUPABASE_ACCESS_TOKEN to .env.local. VITE_SUPABASE_URL is also required.",
  );
  process.exit(1);
}

const ref = new URL(supabaseUrl).hostname.split(".")[0];
const api = "https://api.supabase.com/v1";

async function call(method, path, body) {
  const response = await fetch(`${api}${path}`, {
    method,
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const text = await response.text();
  let json;
  try {
    json = text ? JSON.parse(text) : null;
  } catch {
    json = null;
  }
  if (!response.ok) {
    throw new Error(`${method} ${path} failed (${response.status}): ${json?.message ?? text}`);
  }
  return json;
}

const args = new Set(process.argv.slice(2));

async function applyMigrations() {
  const dir = join(root, "supabase", "migrations");
  const files = readdirSync(dir)
    .filter((name) => name.endsWith(".sql"))
    .sort();
  for (const file of files) {
    const sql = readFileSync(join(dir, file), "utf8");
    process.stdout.write(`Applying ${file}... `);
    try {
      await call("POST", `/projects/${ref}/database/query`, { query: sql });
      console.log("ok");
    } catch (error) {
      console.log("FAILED");
      console.error(error.message);
      process.exit(1);
    }
  }
}

async function updateAuthConfig() {
  const patch = {
    site_url: "http://127.0.0.1:5173",
    uri_allow_list: [
      "http://127.0.0.1:5173/**",
      "http://localhost:5173/**",
      "http://127.0.0.1:4173/**",
      "http://localhost:4173/**",
      "ply64://auth/callback",
    ].join(","),
    password_min_length: 10,
    mailer_autoconfirm: false,
  };
  await call("PATCH", `/projects/${ref}/config/auth`, patch);
  console.log(
    `Auth config: site_url=${patch.site_url}, min password=${patch.password_min_length}, autoconfirm=false, redirect URLs set`,
  );
}

// Stores the server-side secret key in the gitignored .env.local for the RLS tests.
async function writeServiceKey() {
  const keys = await call("GET", `/projects/${ref}/api-keys?reveal=true`);
  const list = Array.isArray(keys) ? keys : [];
  const pick = list.find(
    (key) =>
      typeof key.api_key === "string" &&
      (key.type === "secret" || key.name === "service_role" || String(key.type ?? "").includes("secret")),
  );
  if (!pick) {
    console.log("No secret/service key found in the API response.");
    return;
  }
  const envPath = join(root, ".env.local");
  let content = existsSync(envPath) ? readFileSync(envPath, "utf8") : "";
  content = content.replace(/^SUPABASE_SERVICE_ROLE_KEY=.*$/m, "").replace(/\n{3,}/g, "\n\n");
  if (!content.endsWith("\n")) content += "\n";
  content += `SUPABASE_SERVICE_ROLE_KEY=${pick.api_key}\n`;
  writeFileSync(envPath, content, "utf8");
  console.log(`Wrote the ${pick.name ?? pick.type ?? "secret"} key to .env.local as SUPABASE_SERVICE_ROLE_KEY (value not printed).`);
}

async function main() {
  if (!args.has("--skip-migrations")) await applyMigrations();
  if (!args.has("--skip-config")) await updateAuthConfig();
  if (args.has("--write-service-key")) await writeServiceKey();
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
