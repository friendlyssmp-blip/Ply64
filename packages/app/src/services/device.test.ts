import { describe, expect, it } from "vitest";
import { describeUserAgent } from "./device";

describe("user agent labels", () => {
  it("recognises the Windows desktop app", () => {
    const ua =
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Ply64/0.0.0 Chrome/140.0.0.0 Electron/45.8.2 Safari/537.36";
    expect(describeUserAgent(ua)).toEqual({ device: "Ply64 for Windows", os: "Windows 10/11" });
  });

  it("recognises browsers and systems", () => {
    expect(
      describeUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36 Edg/140.0.0.0",
      ),
    ).toEqual({ device: "Edge", os: "Windows 10/11" });
    expect(
      describeUserAgent("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Gecko/20100101 Firefox/141.0"),
    ).toEqual({ device: "Firefox", os: "macOS" });
    expect(
      describeUserAgent("Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36"),
    ).toEqual({ device: "Chrome", os: "Android" });
    expect(describeUserAgent("")).toEqual({ device: "Browser", os: "Unknown OS" });
  });
});
