import type { NextConfig } from "next";

const proxyOrigin = (process.env.API_PROXY_ORIGIN ?? "http://localhost:3000")
  .trim()
  .replace(/\/+$/, "");
const publicApiBase =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  process.env.NEXT_PUBLIC_API_BASE?.trim() ||
  "";
const publicApiOrigin = /^https?:\/\//i.test(publicApiBase)
  ? new URL(publicApiBase).origin
  : "";
const devEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

const connectSources = Array.from(
  new Set(
    [
      "'self'",
      ...(process.env.NODE_ENV === "development" ? [proxyOrigin] : []),
      publicApiOrigin,
      "https://api.openweathermap.org",
    ].filter(Boolean),
  ),
).join(" ");

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${devEval}`,
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com data:",
  "img-src 'self' data: blob: https:",
  `connect-src ${connectSources}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  turbopack: {
    root: process.cwd(),
  },
  async rewrites() {
    if (process.env.NODE_ENV !== "development") return [];
    return [
      {
        source: "/api/:path*",
        destination: `${proxyOrigin}/api/:path*`,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "DENY" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
          {
            key: "Content-Security-Policy",
            value: csp,
          },
        ],
      },
    ];
  },
};

export default nextConfig;