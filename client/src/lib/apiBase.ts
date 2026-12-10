export function getApiBase(fallback = "http://localhost:3000"): string {
  const configuredBase = process.env.NEXT_PUBLIC_API_URL ?? fallback;
  return configuredBase.trim().replace(/\/+$/, "").replace(/\/api$/i, "");
}
