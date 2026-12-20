import { describe, expect, it } from "vitest";
import { checkPasswordBreached, sha1HexUpper } from "./hibp";

const PASSWORD = "Password123!";

function fakeFetch(status: number, body: string, calls: string[] = []): typeof fetch {
  return (async (input: RequestInfo | URL) => {
    calls.push(String(input));
    return new Response(body, { status });
  }) as typeof fetch;
}

describe("HIBP k-anonymity check", () => {
  it("hashes with SHA-1 uppercase", async () => {
    const hash = await sha1HexUpper("password");
    expect(hash).toBe("5BAA61E4C9B93F3F0682250B6CF8331B7EE68FD8");
  });

  it("sends only the 5-character prefix and detects a breach", async () => {
    const hash = await sha1HexUpper(PASSWORD);
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);
    const calls: string[] = [];
    const result = await checkPasswordBreached(
      PASSWORD,
      fakeFetch(200, `0000000000000000000000000000000000:12\r\n${suffix}:7\r\n`, calls),
    );
    expect(result).toEqual({ breached: true, checked: true });
    expect(calls[0]).toBe(`https://api.pwnedpasswords.com/range/${prefix}`);
    expect(calls[0]).not.toContain(suffix);
  });

  it("reports a clean password", async () => {
    const result = await checkPasswordBreached(PASSWORD, fakeFetch(200, "AAAA:3\r\nBBBB:9\r\n"));
    expect(result).toEqual({ breached: false, checked: true });
  });

  it("fails open when the API is unreachable or errors", async () => {
    const failing = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    expect(await checkPasswordBreached(PASSWORD, failing)).toEqual({ breached: false, checked: false });
    expect(await checkPasswordBreached(PASSWORD, fakeFetch(503, ""))).toEqual({
      breached: false,
      checked: false,
    });
    expect(await checkPasswordBreached("", fakeFetch(200, ""))).toEqual({ breached: false, checked: false });
  });
});
