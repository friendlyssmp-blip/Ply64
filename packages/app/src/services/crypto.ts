/** Small Web Crypto helpers used for recovery codes and trusted devices. */

export function bytesToHex(bytes: Uint8Array): string {
  let out = "";
  for (const byte of bytes) out += byte.toString(16).padStart(2, "0");
  return out;
}

/** Random bytes from the platform CSPRNG. */
export function randomBytes(count: number): Uint8Array {
  const bytes = new Uint8Array(count);
  crypto.getRandomValues(bytes);
  return bytes;
}

/** Random hex string of `count` bytes. */
export function randomHex(count: number): string {
  return bytesToHex(randomBytes(count));
}

/** SHA-256 hex digest (lowercase). */
export async function sha256Hex(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return bytesToHex(new Uint8Array(digest));
}
