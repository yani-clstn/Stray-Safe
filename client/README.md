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
should call a separately hosted API directly.
