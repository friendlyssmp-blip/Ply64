export interface DeviceInfo {
  device: string;
  os: string;
}

/** Turns a user agent string into a short device and OS label. */
export function describeUserAgent(userAgent: string): DeviceInfo {
  const ua = userAgent || "";
  let os = "Unknown OS";
  if (/Windows NT 10\.0/.test(ua)) os = "Windows 10/11";
  else if (/Windows/.test(ua)) os = "Windows";
  else if (/Android/.test(ua)) os = "Android";
  else if (/iPhone|iPad|iPod/.test(ua)) os = "iOS";
  else if (/Mac OS X|Macintosh/.test(ua)) os = "macOS";
  else if (/Linux/.test(ua)) os = "Linux";

  let device = "Browser";
  if (/Electron\//.test(ua)) device = "Ply64 for Windows";
  else if (/Edg\//.test(ua)) device = "Edge";
  else if (/OPR\//.test(ua)) device = "Opera";
  else if (/Firefox\//.test(ua)) device = "Firefox";
  else if (/Chrome\//.test(ua)) device = "Chrome";
  else if (/Safari\//.test(ua)) device = "Safari";

  return { device, os };
}

/** Device and OS of this window. */
export function currentDevice(): DeviceInfo {
  if (typeof navigator === "undefined") return { device: "Browser", os: "Unknown OS" };
  return describeUserAgent(navigator.userAgent);
}
