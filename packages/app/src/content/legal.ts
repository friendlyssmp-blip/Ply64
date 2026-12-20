export interface LegalSection {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}

/** Editable legal text shown on /terms. English, plain language. */
export const TERMS_SECTIONS: LegalSection[] = [
  {
    heading: "1. About Ply64",
    paragraphs: [
      "Ply64 is a free chess application for Windows and the web. By creating an account or using the app you agree to these terms.",
      "Ply64 is open source software released under the GPL-3.0-or-later license. The source code is published on GitHub.",
    ],
  },
  {
    heading: "2. Your account",
    paragraphs: [
      "You must be 13 years or older to create an account. Give a real e-mail address that you control.",
      "Keep your password private. Enable two-factor authentication for extra protection. You are responsible for what happens in your account.",
      "Do not share your account, create accounts for other people, or use automated tools to play games for you.",
    ],
  },
  {
    heading: "3. Fair play",
    paragraphs: [
      "Online games must be played by people. Engine assistance, bots and other outside help are not allowed in rated online games.",
      "You can play against the built-in bots at any time. Bot games never change your online rating.",
    ],
  },
  {
    heading: "4. Behaviour",
    paragraphs: [
      "Be respectful. Harassment, threats, hate speech, spam, cheating and illegal content are not allowed in chat, profiles, usernames or messages.",
      "We may remove content, limit features or close accounts that break these rules.",
    ],
  },
  {
    heading: "5. Service",
    paragraphs: [
      "Ply64 is provided as is, without warranties. Free services may change, pause or stop.",
      "Offline features such as local games and bot games keep working without a server. Online features depend on free third-party services with limits.",
    ],
  },
  {
    heading: "6. Ending your account",
    paragraphs: [
      "You can request account deletion from Settings, Account. Deletion has a 14-day grace period; you can cancel it by signing in again.",
      "We may close accounts that break these terms or the law.",
    ],
  },
  {
    heading: "7. Changes",
    paragraphs: [
      "We may update these terms. The date above shows the last change. Big changes will be announced in the app.",
    ],
  },
];

/** Editable legal text shown on /privacy. English, plain language. */
export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    heading: "1. What Ply64 stores",
    paragraphs: ["We collect only what the service needs to work:"],
    bullets: [
      "Account: e-mail address, username, display name, optional birth date, hashed password (managed by Supabase Auth).",
      "Security: two-factor authentication factors, hashed recovery codes, trusted devices, and sign-in history with device name, operating system, a hashed IP address and country.",
      "Optional phone number: stored as a SHA-256 hash and a masked tail only. The full number is not stored.",
      "Profile and game data you create in later updates (for example ratings, games and friends).",
    ],
  },
  {
    heading: "2. Local data",
    paragraphs: [
      "Appearance settings, board settings, bot-game ratings and your sign-in session are stored on your device (localStorage). They are not sent to us except where a feature needs them.",
      "Ply64 has no analytics and no telemetry by default.",
    ],
  },
  {
    heading: "3. How data is used",
    paragraphs: [
      "Your data is used to run your account, keep it secure, prevent abuse and (when online play arrives) calculate ratings and matchmaking.",
      "Your e-mail address is used for verification, password reset and security alerts. It is never shown on your public profile.",
    ],
  },
  {
    heading: "4. What is public",
    paragraphs: [
      "Your public profile shows your username, display name, avatar, country and join date. Nothing else is public.",
      "Private rows in the database are protected by row level security: another signed-in user cannot read or change them.",
    ],
  },
  {
    heading: "5. Password checks",
    paragraphs: [
      "New passwords are checked against the Have I Been Pwned k-anonymity API. Only the first 5 characters of a SHA-1 hash leave your device; your password never does.",
    ],
  },
  {
    heading: "6. Processors",
    paragraphs: [
      "Supabase hosts the database and authentication service. Cloudflare Turnstile protects forms against abuse when enabled. Have I Been Pwned checks passwords.",
      "These providers process data only to deliver their service.",
    ],
  },
  {
    heading: "7. Your rights",
    paragraphs: [
      "You can update your profile and security data in Settings, and request account deletion there. Deletion removes your data after a 14-day grace period.",
      "You can ask for a copy of your data or contact us about privacy questions through the support link in the repository.",
    ],
  },
];
