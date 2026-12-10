const defaultFallback =
  process.env.NODE_ENV === "production" ? "" : "http://localhost:3000";

export function getApiBase(fallback = defaultFallback): string {
  const configuredBase =
    process.env.NEXT_PUBLIC_API_URL?.trim() ||
    process.env.NEXT_PUBLIC_API_BASE?.trim() ||
    fallback;
  return configuredBase.trim().replace(/\/+$/, "").replace(/\/api$/i, "");
}
