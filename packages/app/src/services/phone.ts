import { en } from "../strings/en";

export type PhoneVerificationStatus = "unverified" | "verified" | "rejected";

export interface PhoneVerificationResult {
  status: PhoneVerificationStatus;
  message: string;
}

/**
 * Contract for phone verification (Section 7.3). SMS is not sustainably free,
 * so the active implementation is NoopVerifier until a budget exists.
 */
export interface PhoneVerifier {
  readonly id: string;
  readonly available: boolean;
  verify(phoneE164: string): Promise<PhoneVerificationResult>;
}

/** SMS verification is never sent. The number stays flagged as unverified. */
export class NoopVerifier implements PhoneVerifier {
  readonly id = "noop";
  readonly available = false;

  verify(): Promise<PhoneVerificationResult> {
    return Promise.resolve({
      status: "unverified",
      message: en.privacySettings.verifierNote,
    });
  }
}

/** The verifier used by the Privacy settings. Swap it to add a provider later. */
export const activePhoneVerifier: PhoneVerifier = new NoopVerifier();
