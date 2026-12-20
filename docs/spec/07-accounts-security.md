# Section 7: ACCOUNTS AND SECURITY

---------------------------------------------------------------------
7.1 Sign-up and sign-in
  - Email + password with mandatory email verification.
  - "Continue with Google" (OAuth 2.0 via Supabase, PKCE).
  - Unique username: 3-20 chars [a-zA-Z0-9_-], case-insensitive
    uniqueness, profanity filter, reserved names (admin, ply64,
    support, moderator...).
  - Passwords: minimum 10 characters; check against known breaches
    with the Have I Been Pwned k-anonymity API (free); strength meter;
    never log or store plain passwords.
  - Cloudflare Turnstile on sign-up, on sign-in after 3 failures and
    on password reset.
  - Password reset by one-time, short-lived email link.
  - Age gate: "I am 13 or older" checkbox; optional birth date; chat
    off by default for under-18.
  - Terms of Service and Privacy Policy pages (English, editable text).

7.2 Two-factor authentication (2FA)
  - TOTP (Google Authenticator, Authy, Aegis...) via Supabase MFA:
    QR code + manual key, 6-digit code.
  - 10 single-use recovery codes, stored as hashes, downloadable and
    printable, shown once.
  - Require a fresh 2FA check to: change password, email or phone,
    delete the account, view sessions.
  - "Trust this device for 30 days" option.
  - Security page: 2FA status, active sessions/devices (browser or
    "Ply64 for Windows", OS, approximate country, last activity) with
    "Sign out everywhere", recent sign-in history, email alert on a
    new device.

7.3 Phone number (optional) - honest design
  SMS verification is not sustainably free. Therefore:
  1. Phone field in E.164 with a country picker (libphonenumber-js).
  2. Store it encrypted/hashed, flagged "unverified". Uses: find
     friends by number (opt-in, hash matching) and recovery contact.
  3. Define a PhoneVerifier interface with a NoopVerifier active. If a
     budget ever exists, plug in a provider without UI changes.
  4. Never show the phone number publicly. Hidden by default.

7.4 Data and backend security
  - Row Level Security ON for EVERY table with explicit policies. Users
    read/write only their own rows. Public profile data is exposed via
    views with limited columns. Write automated RLS tests that prove
    user A cannot read or modify user B's private data.
  - Service-role key only inside Edge Functions.
  - Online moves are validated server-side (Section 9.3).
  - Rate limiting on sensitive actions (sign-in, matchmaking, friend
    requests, chat, uploads).
  - Zod validation on client and server for every input.
  - Web: strict CSP, HSTS, X-Content-Type-Options, Referrer-Policy
    (Netlify _headers / netlify.toml).
  - Image uploads: PNG/JPG/WebP only, 2 MB max input, re-encode to
    WebP client-side, random file names, per-user storage policies.
  - XSS: never dangerouslySetInnerHTML; sanitise chat and bio.
  - Reports and blocks (cheating, abuse, inappropriate images).
  - Privacy: export my data (JSON), delete my account (real deletion
    after a 14-day grace period), consent log. Design with GDPR and
    Quebec Law 25 in mind. No analytics or telemetry by default.
  - Dependencies: npm audit in CI, Dependabot enabled.
