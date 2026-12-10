// The laptop that writes programs for every visitor (see laptop/README.md).
// Change DEFAULT_LAPTOP_URL below to use your own laptop, or set NEXT_PUBLIC_LAPTOP_URL in your
// hosting settings, which wins over it.
const PLACEHOLDER = "https://YOUR-LAPTOP.YOUR-TAILNET.ts.net";
// The default laptop: Kaamil's, through Tailscale Funnel. Set NEXT_PUBLIC_LAPTOP_URL to use another one.
const DEFAULT_LAPTOP_URL = "https://crasher.tail8a1490.ts.net";

// Only a plain http(s) address counts: no ?query, #hash or user:password, which would break "/generate".
function laptopBase(value: string) {
  try {
    const url = new URL(value.trim());
    if (url.protocol !== "https:" && url.protocol !== "http:") return "";
    if (url.search || url.hash || url.username || url.password) return "";
    return url.origin + url.pathname.replace(/\/+$/, "");
  } catch {
    return "";
  }
}

export const LAPTOP_URL = laptopBase(process.env.NEXT_PUBLIC_LAPTOP_URL || DEFAULT_LAPTOP_URL);
export const LAPTOP_CONFIGURED = LAPTOP_URL !== "" && LAPTOP_URL !== laptopBase(PLACEHOLDER);
