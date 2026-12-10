// The laptop that writes programs for every visitor (see laptop/README.md).
// TODO(laptop address): replace the placeholder with your Tailscale Funnel address,
// or set NEXT_PUBLIC_LAPTOP_URL in your hosting settings, which wins over this value.
const PLACEHOLDER = "https://YOUR-LAPTOP.YOUR-TAILNET.ts.net";
const DEFAULT_LAPTOP_URL = PLACEHOLDER;

export const LAPTOP_URL = (process.env.NEXT_PUBLIC_LAPTOP_URL || DEFAULT_LAPTOP_URL).trim().replace(/\/+$/, "");
export const LAPTOP_CONFIGURED = LAPTOP_URL !== PLACEHOLDER && /^https?:\/\/[^/\s]+/i.test(LAPTOP_URL);
