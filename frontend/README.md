# ROOMIXA Frontend SPA

Independent React + Vite + Tailwind CSS frontend application for **ROOMIXA**.

## Quick Start (Standalone)
```bash
npm install
cp .env.example .env
npm run dev       # Local dev server on http://localhost:5173 (proxies /api -> localhost:5000)
npm run build     # Production build into dist/
```

## Separate Backend Configuration
Set `VITE_API_URL` (e.g. `https://api.your-domain.in/api`) and `VITE_SOCKET_URL` (e.g. `https://api.your-domain.in`) in `.env` or Render/Vercel environment settings so the frontend connects directly to the standalone backend API.
