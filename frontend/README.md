# CRISISCHAIN AI frontend

The React and Vite frontend for the CRISISCHAIN AI disaster-intelligence dashboard.

## Development

```bash
npm ci
npm run dev
```

The Vite development server proxies API requests to `http://127.0.0.1:8000`. Start the FastAPI backend separately; see the project [quick start](../QUICKSTART.md).

## Available scripts

- `npm run dev` — start the development server
- `npm run lint` — run ESLint
- `npm test` — verify the Vercel service and routing configuration
- `npm run build` — create a production build
- `npm run preview` — preview the production build locally

For a separately hosted API, set `VITE_API_URL` to its base URL when building the frontend.
