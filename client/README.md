# Stray Safe Web Client

The public website and telemetry dashboard are built with Next.js App Router, React,
TypeScript, Tailwind CSS, and Lucide icons.

## Development

Install dependencies and run the web client:

```bash
npm install
npm run dev
```

The app starts at `http://localhost:3001`. To use the local API, run the server
in a second terminal (`cd ../server && npm run dev`). During development, Next
rewrites `/api/*` requests to `http://localhost:3000`.

## Validation and production

```bash
npm run lint
npm run typecheck
npm run build
npm run start
```

Set `API_PROXY_ORIGIN` if the development API runs somewhere other than
`http://localhost:3000`. `NEXT_PUBLIC_API_URL` may be set when the frontend
should call a separately hosted API directly. `NEXT_PUBLIC_API_BASE` is also
accepted as an alias. Both values should be an API origin (with or without a
trailing `/api`); localhost remains the development fallback.

For the unified Vercel deployment, leave both public API variables unset to use
same-origin `/api` requests routed to the serverless API. If the API is hosted
on a different domain, set `NEXT_PUBLIC_API_URL` in Vercel to that API's HTTPS
origin and add the exact frontend origin to the server's comma-separated
`CLIENT_ORIGIN` allowlist. Redeploy after changing public Next.js environment
variables.
