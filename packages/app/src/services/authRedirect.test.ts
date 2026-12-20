import { describe, expect, it } from "vitest";
import { parseAuthCallbackUrl } from "./authRedirect";

describe("auth callback URL parsing", () => {
  it("reads PKCE codes from query strings", () => {
    expect(parseAuthCallbackUrl("http://127.0.0.1:5173/?code=abc123")).toEqual({
      kind: "code",
      code: "abc123",
    });
    expect(parseAuthCallbackUrl("ply64://auth/callback?code=desk-code")).toEqual({
      kind: "code",
      code: "desk-code",
    });
  });

  it("reads codes inside the hash route", () => {
    expect(parseAuthCallbackUrl("http://127.0.0.1:5173/#/auth/callback?code=xyz")).toEqual({
      kind: "code",
      code: "xyz",
    });
  });

  it("reads token pairs from the hash fragment", () => {
    expect(
      parseAuthCallbackUrl("http://localhost:4173/#access_token=tok&refresh_token=ref&type=signup"),
    ).toEqual({ kind: "tokens", accessToken: "tok", refreshToken: "ref" });
  });

  it("reads token_hash and type for OTP verification", () => {
    expect(parseAuthCallbackUrl("app://ply64/index.html?token_hash=hash1&type=recovery")).toEqual({
      kind: "otp",
      tokenHash: "hash1",
      type: "recovery",
    });
  });

  it("reads errors from Supabase", () => {
    expect(
      parseAuthCallbackUrl("http://host/?error=access_denied&error_description=Link%20expired"),
    ).toEqual({ kind: "error", code: "access_denied", description: "Link expired" });
  });

  it("ignores normal routes and invalid URLs", () => {
    expect(parseAuthCallbackUrl("http://host/#/play")).toBeNull();
    expect(parseAuthCallbackUrl("http://host/#/auth/callback")).toBeNull();
    expect(parseAuthCallbackUrl("not a url")).toBeNull();
  });
});
