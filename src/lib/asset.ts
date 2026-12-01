// Prefix for files in /public. "/" on the live site; overridable for previews.
const BASE = process.env.NEXT_PUBLIC_BASE ?? "/";

// Preview builds can inline files (window.__ASSETS = { "logo.jpg": "data:..." }).
const inlined = (): Record<string, string> | undefined =>
  typeof window === "undefined" ? undefined : (window as unknown as { __ASSETS?: Record<string, string> }).__ASSETS;

export const asset = (path: string) => {
  const clean = path.replace(/^\//, "");
  return inlined()?.[clean] ?? `${BASE}${clean}`;
};

export const IS_PREVIEW = process.env.NEXT_PUBLIC_PREVIEW === "1";
