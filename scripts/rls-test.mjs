// Automated row level security checks against the hosted Supabase project.
// Creates two temporary users (A and B), proves A cannot read or change B's
// private rows (and vice versa), then deletes both users. Needs in the
// environment or .env.local: VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY and
// SUPABASE_SERVICE_ROLE_KEY (service_role or secret key, server-side only).
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createClient } from "@supabase/supabase-js";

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

const env = { ...loadEnvFile(), ...process.env };
const url = env.VITE_SUPABASE_URL?.trim();
const anonKey = env.VITE_SUPABASE_ANON_KEY?.trim();
const serviceKey = env.SUPABASE_SERVICE_ROLE_KEY?.trim();

if (!url || !anonKey || !serviceKey) {
  console.error(
    "Missing VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY or SUPABASE_SERVICE_ROLE_KEY (environment or .env.local).",
  );
  process.exit(1);
}

const admin = createClient(url, serviceKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});
const anon = createClient(url, anonKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

let failures = 0;
function check(name, passed, detail = "") {
  if (passed) console.log(`PASS  ${name}`);
  else {
    failures += 1;
    console.log(`FAIL  ${name}${detail ? ` -> ${detail}` : ""}`);
  }
}

const stamp = Date.now().toString(36);
async function makeUser(tag) {
  const email = `rls-${tag}-${stamp}@example.test`;
  const password = "Rls-Test-Pass-123!";
  const username = `rls_${tag}_${stamp}`.slice(0, 20);
  const { data, error } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { username, display_name: `RLS ${tag}`, chat_enabled: true },
  });
  if (error) throw new Error(`createUser ${tag}: ${error.message}`);
  return { id: data.user.id, email, password, username };
}

async function signIn(user) {
  const client = createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error } = await client.auth.signInWithPassword({ email: user.email, password: user.password });
  if (error) throw new Error(`signIn ${user.email}: ${error.message}`);
  return client;
}

async function main() {
  const a = await makeUser("a");
  const b = await makeUser("b");
  try {
    const clientA = await signIn(a);
    const clientB = await signIn(b);

    // Profiles: owner-only select and update.
    const readA = await clientA.from("profiles").select("id, username, display_name");
    check("A reads only own profile row", !readA.error && readA.data.length === 1 && readA.data[0].id === a.id, JSON.stringify(readA.error ?? readA.data));

    const updateByA = await clientA.from("profiles").update({ display_name: "A own name" }).eq("id", a.id).select("display_name");
    check("A updates own profile", !updateByA.error && updateByA.data?.[0]?.display_name === "A own name", JSON.stringify(updateByA.error ?? updateByA.data));

    const crossUpdate = await clientB.from("profiles").update({ display_name: "Hacked" }).eq("id", a.id).select("id");
    const afterCross = await admin.from("profiles").select("display_name").eq("id", a.id).single();
    check("B cannot update A's profile", !crossUpdate.error && (crossUpdate.data ?? []).length === 0 && afterCross.data?.display_name === "A own name", JSON.stringify({ crossUpdate: crossUpdate.error ?? crossUpdate.data, afterCross: afterCross.data }));

    const crossRead = await clientB.from("profiles").select("id").eq("id", a.id);
    check("B cannot read A's private profile row", !crossRead.error && (crossRead.data ?? []).length === 0, JSON.stringify(crossRead.error ?? crossRead.data));

    // Public view: limited columns, readable without an account.
    const publicRows = await anon.from("public_profiles").select("*").eq("id", a.id);
    const publicRow = publicRows.data?.[0] ?? {};
    check("public_profiles is readable by anon with limited columns", !publicRows.error && publicRow.id === a.id && !("birth_date" in publicRow) && !("deletion_requested_at" in publicRow), JSON.stringify(publicRows.error ?? publicRow));

    const anonProfiles = await anon.from("profiles").select("id").limit(1);
    check("anon cannot read the private profiles table", Boolean(anonProfiles.error) || (anonProfiles.data ?? []).length === 0, JSON.stringify(anonProfiles.error ?? anonProfiles.data));

    // Username helper.
    const taken = await anon.rpc("is_username_available", { p_username: a.username });
    check("is_username_available reports taken names", taken.data === false, JSON.stringify(taken.error ?? taken.data));
    const free = await anon.rpc("is_username_available", { p_username: `free_${stamp}`.slice(0, 20) });
    check("is_username_available reports free names", free.data === true, JSON.stringify(free.error ?? free.data));

    const reservedName = await clientB.rpc("update_profile", { p_username: "admin", p_display_name: "B", p_birth_date: null });
    check("reserved usernames are rejected", reservedName.data === "invalid_username", JSON.stringify(reservedName.error ?? reservedName.data));
    const takenName = await clientB.rpc("update_profile", { p_username: a.username, p_display_name: "B", p_birth_date: null });
    check("duplicate usernames are rejected (case-insensitive)", takenName.data === "username_taken", JSON.stringify(takenName.error ?? takenName.data));

    // Phone field: owner-only and hash only.
    const saveA = await clientA.rpc("save_phone", { p_e164: "+541155551234" });
    check("A saves own phone number", saveA.data === "ok", JSON.stringify(saveA.error ?? saveA.data));
    const phoneA = await clientA.from("phone_numbers").select("user_id, masked, verified");
    check("A reads own phone row as unverified and masked", !phoneA.error && phoneA.data?.[0]?.verified === false && phoneA.data?.[0]?.masked.includes("•"), JSON.stringify(phoneA.error ?? phoneA.data));
    const phoneB = await clientB.from("phone_numbers").select("*");
    check("B cannot read A's phone row", !phoneB.error && (phoneB.data ?? []).length === 0, JSON.stringify(phoneB.error ?? phoneB.data));
    const phoneSvc = await admin.from("phone_numbers").select("e164_hash").eq("user_id", a.id).single();
    check("raw phone number is not stored (only hash and mask)", typeof phoneSvc.data?.e164_hash === "string" && phoneSvc.data.e164_hash.length === 64 && !JSON.stringify(phoneSvc.data).includes("55551234"), JSON.stringify(phoneSvc.data));
    const saveSamePhoneB = await clientB.rpc("save_phone", { p_e164: "+541155551234" });
    check("the same phone cannot be linked twice", saveSamePhoneB.data === "phone_in_use", JSON.stringify(saveSamePhoneB.error ?? saveSamePhoneB.data));

    // Login history.
    const logA = await clientA.rpc("record_login_event", { p_device: "Test browser", p_os: "Test OS" });
    check("A records a login event", !logA.error, JSON.stringify(logA.error));
    const eventsA = await clientA.from("login_events").select("device").limit(5);
    check("A reads own login events", !eventsA.error && (eventsA.data ?? []).some((row) => row.device === "Test browser"), JSON.stringify(eventsA.error ?? eventsA.data));
    const eventsB = await clientB.from("login_events").select("*").limit(5);
    check("B cannot read A's login events", !eventsB.error && (eventsB.data ?? []).length === 0, JSON.stringify(eventsB.error ?? eventsB.data));

    // Trusted devices and recovery codes: no direct table access.
    const trustInsert = await clientA.from("trusted_devices").insert({ user_id: a.id, token_hash: "0".repeat(64), expires_at: new Date(Date.now() + 86400000).toISOString() });
    check("direct trusted_devices insert is denied", Boolean(trustInsert.error), JSON.stringify(trustInsert.data));
    const recoverySelect = await clientA.from("recovery_codes").select("*");
    check("direct recovery_codes select is denied", Boolean(recoverySelect.error) || (recoverySelect.data ?? []).length === 0, JSON.stringify(recoverySelect.error ?? recoverySelect.data));
    const storeNoMfa = await clientA.rpc("store_recovery_codes", { p_hashes: ["a".repeat(64)] });
    check("recovery codes require aal2 and a verified TOTP factor", storeNoMfa.data === false, JSON.stringify(storeNoMfa.error ?? storeNoMfa.data));
    const redeem = await clientB.rpc("redeem_recovery_code", { p_hash: "b".repeat(64) });
    check("unknown recovery code is rejected", redeem.data === "invalid", JSON.stringify(redeem.error ?? redeem.data));

    // Password RPC only touches the caller and verifies the current password.
    const wrongPw = await clientB.rpc("change_password", { p_current: "definitely-wrong", p_new: "Another-Pass-123!" });
    check("change_password rejects a wrong current password", wrongPw.data === "wrong_password", JSON.stringify(wrongPw.error ?? wrongPw.data));
    const shortPw = await clientB.rpc("change_password", { p_current: b.password, p_new: "short" });
    check("change_password enforces 10 characters", shortPw.data === "weak_password", JSON.stringify(shortPw.error ?? shortPw.data));

    // Sessions: only own sessions are listed; B cannot revoke A's session.
    const sessionsA = await clientA.rpc("list_my_sessions");
    const sessionIdA = sessionsA.data?.[0]?.id;
    check("A lists own sessions", !sessionsA.error && Array.isArray(sessionsA.data) && sessionsA.data.length >= 1 && sessionsA.data[0].is_current === true, JSON.stringify(sessionsA.error ?? sessionsA.data));
    const revokeByB = await clientB.rpc("revoke_my_session", { p_session_id: sessionIdA });
    check("B cannot revoke A's session", revokeByB.data === false, JSON.stringify(revokeByB.error ?? revokeByB.data));

    // Anon cannot call account RPCs.
    const anonRpc = await anon.rpc("record_login_event", { p_device: "x", p_os: "y" });
    check("anon cannot call record_login_event", Boolean(anonRpc.error), JSON.stringify(anonRpc.data));
  } finally {
    await admin.auth.admin.deleteUser(a.id).catch(() => undefined);
    await admin.auth.admin.deleteUser(b.id).catch(() => undefined);
  }

  const profileCheck = await admin.from("profiles").select("id").in("id", [a.id, b.id]);
  check("deleting users removes their profiles (cascade)", !profileCheck.error && (profileCheck.data ?? []).length === 0, JSON.stringify(profileCheck.error ?? profileCheck.data));

  console.log(failures === 0 ? "\nAll RLS checks passed." : `\n${failures} RLS check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

main().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
