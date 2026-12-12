import type { NextConfig } from "next";

const activeLanHosts = ["10.148.26.82", "10.21.208.82", "10.43.192.82"];
const defaultDevBackend = "http://localhost:3000";

const proxyOrigin = (process.env.API_PROXY_ORIGIN ?? defaultDevBackend)
  .trim()
  .replace(/\/+$/, "");
const publicApiBase =
  process.env.NEXT_PUBLIC_API_URL?.trim() ||
  process.env.NEXT_PUBLIC_API_BASE?.trim() ||
  (process.env.NODE_ENV === "development" ? defaultDevBackend : "");
const publicApiOrigin = /^https?:\/\//i.test(publicApiBase)
  ? new URL(publicApiBase).origin
  : "";
const devEval = process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";

const lanBackendOrigins =
  process.env.NODE_ENV === "development"
    ? activeLanHosts.flatMap((host) => [`http://${host}:3000`, `http://${host}:3001`])
    : [];

const connectSources = Array.from(
  new Set(
    [
      "'self'",
      ...(process.env.NODE_ENV === "development"
        ? [proxyOrigin, "http://localhost:3000", "http://localhost:3001", ...lanBackendOrigins, "ws:", "wss:"]
        : []),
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
  "img-src 'self' data: blob: https: http://10.43.192.234:81 http://10.43.192.82:3000 http://localhost:3000 http://localhost:3001",
  `connect-src ${connectSources}`,
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join("; ");

const nextConfig: NextConfig = {
  allowedDevOrigins: [
    ...activeLanHosts,
    ...activeLanHosts.map((host) => `${host}:3001`),
    "localhost",
    "localhost:3001",
    "127.0.0.1",
  ],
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