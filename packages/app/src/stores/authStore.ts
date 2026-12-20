import { create } from "zustand";
import type { Session } from "@supabase/supabase-js";
import { getDesktopBridge } from "../platform";
import {
  claimTrustedDevice,
  isFreshMfa,
  PROFILE_COLUMNS,
  recordLoginEvent,
  type AccountProfile,
} from "../services/account";
import {
  consumeRecoveryPending,
  enqueueExternalCallback,
  takePendingCallback,
  type AuthCallback,
} from "../services/authRedirect";
import { sha256Hex } from "../services/crypto";
import { currentDevice } from "../services/device";
import { getTrustedToken } from "../services/trustedDevice";
import { getSupabase, isSupabaseConfigured } from "../services/supabase";
import { en } from "../strings/en";

export type AuthStatus = "loading" | "unconfigured" | "signed_out" | "signed_in" | "mfa_required";

export interface VerifiedFactor {
  id: string;
  friendlyName: string;
}

export interface AuthState {
  status: AuthStatus;
  session: Session | null;
  userId: string | null;
  email: string | null;
  factors: VerifiedFactor[];
  /** False while a user with TOTP waits for the code or a trusted device. */
  elevated: boolean;
  /** True when a TOTP code was verified in the last 10 minutes (or no TOTP). */
  freshMfa: boolean;
  profile: AccountProfile | null;
  /** One-off message for the next auth screen (link expired, error, ...). */
  notice: string | null;
  refresh: () => Promise<void>;
  setProfile: (profile: AccountProfile | null) => void;
  setFreshMfa: (fresh: boolean) => void;
  setNotice: (notice: string | null) => void;
  signOut: (scope?: "local" | "global" | "others") => Promise<void>;
}

function jwtAal(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    if (!payload) return null;
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const json = JSON.parse(atob(padded)) as Record<string, unknown>;
    return typeof json.aal === "string" ? json.aal : null;
  } catch {
    return null;
  }
}

async function completeCallback(callback: AuthCallback): Promise<string | null> {
  const supabase = getSupabase();
  if (callback.kind === "error") {
    return callback.code === "otp_expired" || callback.code === "access_denied"
      ? en.auth.notices.linkExpired
      : en.auth.notices.authError;
  }
  let error: unknown;
  if (callback.kind === "code") {
    ({ error } = await supabase.auth.exchangeCodeForSession(callback.code));
  } else if (callback.kind === "tokens") {
    ({ error } = await supabase.auth.setSession({
      access_token: callback.accessToken,
      refresh_token: callback.refreshToken,
    }));
  } else {
    ({ error } = await supabase.auth.verifyOtp({
      token_hash: callback.tokenHash,
      type: callback.type,
    }));
  }
  if (error) {
    if (typeof window !== "undefined" && window.location.hash.startsWith("#/auth/callback")) {
      window.location.hash = "#/auth/sign-in";
    }
    return en.auth.notices.linkExpired;
  }
  const recovery = consumeRecoveryPending();
  if (typeof window !== "undefined") {
    const onCallbackRoute = window.location.hash.startsWith("#/auth/callback");
    if (recovery) window.location.hash = "#/auth/reset-password";
    else if (onCallbackRoute) window.location.hash = "#/";
  }
  return null;
}

async function computeState(): Promise<Partial<AuthState>> {
  const supabase = getSupabase();
  const { data } = await supabase.auth.getSession();
  const session = data.session;
  if (!session) {
    return {
      status: "signed_out",
      session: null,
      userId: null,
      email: null,
      factors: [],
      elevated: false,
      freshMfa: false,
      profile: null,
    };
  }
  const userId = session.user.id;
  const email = session.user.email ?? null;

  const { data: factorData } = await supabase.auth.mfa.listFactors();
  const factors: VerifiedFactor[] = (factorData?.all ?? [])
    .filter((factor) => factor.factor_type === "totp" && factor.status === "verified")
    .map((factor) => ({ id: factor.id, friendlyName: factor.friendly_name ?? "" }));

  let elevated = false;
  if (factors.length === 0) elevated = true;
  else if (jwtAal(session.access_token) === "aal2") elevated = true;
  else {
    const token = getTrustedToken(userId);
    if (token) elevated = await claimTrustedDevice(await sha256Hex(token));
  }

  if (!elevated) {
    return {
      status: "mfa_required",
      session,
      userId,
      email,
      factors,
      elevated: false,
      freshMfa: false,
      profile: null,
    };
  }

  const freshMfa = factors.length === 0 ? true : await isFreshMfa();
  const { data: profileData } = await supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("id", userId)
    .maybeSingle();

  const info = currentDevice();
  void recordLoginEvent(info.device, info.os).catch(() => undefined);

  return {
    status: "signed_in",
    session,
    userId,
    email,
    factors,
    elevated: true,
    freshMfa,
    profile: (profileData as AccountProfile | null) ?? null,
  };
}

let initialized = false;

/** Subscribes to auth changes and loads the first session. Safe to call twice. */
export async function initAuth(): Promise<void> {
  if (initialized) return;
  initialized = true;
  if (!isSupabaseConfigured) {
    useAuthStore.setState({ status: "unconfigured" });
    return;
  }
  const supabase = getSupabase();
  supabase.auth.onAuthStateChange((event) => {
    if (event === "SIGNED_OUT") {
      useAuthStore.setState({
        status: "signed_out",
        session: null,
        userId: null,
        email: null,
        factors: [],
        elevated: false,
        freshMfa: false,
        profile: null,
      });
      return;
    }
    // Defer out of the callback: Supabase Auth forbids awaiting its methods here.
    window.setTimeout(() => {
      void useAuthStore.getState().refresh();
    }, 0);
  });

  const bridge = getDesktopBridge();
  if (bridge) {
    bridge.onAuthCallback((url) => {
      if (enqueueExternalCallback(url)) void useAuthStore.getState().refresh();
    });
    try {
      const initial = await bridge.getInitialAuthCallback();
      if (initial) enqueueExternalCallback(initial);
    } catch {
      // No pending deep link.
    }
  }

  await useAuthStore.getState().refresh();
}

export const useAuthStore = create<AuthState>((set, get) => ({
  status: isSupabaseConfigured ? "loading" : "unconfigured",
  session: null,
  userId: null,
  email: null,
  factors: [],
  elevated: false,
  freshMfa: false,
  profile: null,
  notice: null,

  refresh: async () => {
    if (!isSupabaseConfigured) return;
    const pending = takePendingCallback();
    let notice: string | null = null;
    if (pending) notice = await completeCallback(pending);
    try {
      const next = await computeState();
      set({ ...next, notice: notice ?? get().notice });
    } catch {
      set({ status: "signed_out", notice: notice ?? en.auth.notices.authError });
    }
  },

  setProfile: (profile) => set({ profile }),
  setFreshMfa: (freshMfa) => set({ freshMfa }),
  setNotice: (notice) => set({ notice }),

  signOut: async (scope = "local") => {
    try {
      await getSupabase().auth.signOut({ scope });
    } catch {
      // Local state is cleared even if the network call fails.
    }
    if (scope === "others") {
      await get().refresh();
      return;
    }
    set({
      status: "signed_out",
      session: null,
      userId: null,
      email: null,
      factors: [],
      elevated: false,
      freshMfa: false,
      profile: null,
    });
  },
}));
