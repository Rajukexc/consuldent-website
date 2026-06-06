# CONSULDENT Website

React frontend for the dental doctor–clinic appointment platform. Connects to **consuldent-service** on Render.

## Live API (Render)

| Use | URL |
|-----|-----|
| **API base (frontend)** | `https://consuldent-service.onrender.com/api/v1` |
| Server | `https://consuldent-service.onrender.com` |
| Swagger | [https://consuldent-service.onrender.com/docs](https://consuldent-service.onrender.com/docs) |
| Health | [https://consuldent-service.onrender.com/health](https://consuldent-service.onrender.com/health) |

## Stack

- **React 18** + **TypeScript** + **Vite**
- **Tailwind CSS** · **React Router** · **TanStack Query** · **FullCalendar**
- **JWT** — `Authorization: Bearer`

## Quick start

```bash
npm install
cp .env.example .env   # already points at Render API
npm run dev              # http://localhost:5173
```

## Environment

| Variable | Production value |
|----------|------------------|
| `VITE_API_BASE_URL` | `https://consuldent-service.onrender.com/api/v1` |

- **`.env.production`** — used by `npm run build` (Render API).
- **Local backend** — in `.env` set `VITE_API_BASE_URL=http://localhost:8000/api/v1` and run consuldent-service locally.

## Deploy website (Vercel, Netlify, Render Static, etc.)

1. Set build env var:
   ```env
   VITE_API_BASE_URL=https://consuldent-service.onrender.com/api/v1
   ```
2. Build command: `npm run build`
3. Output directory: `dist`

Or rely on `.env.production` in the repo (already configured).

## CORS (required when website ≠ API domain)

On **Render** → **consuldent-service** → **Environment** → `CORS_ORIGINS`:

```text
https://your-website.com,https://www.yourwebsite.com,http://localhost:5173
```

Comma-separated. Save and redeploy the API. Without this, the browser blocks requests from your site.

## Render free tier

The API may take **~30 seconds** to respond on the first request after idle (cold start). Retry or wait once; later requests are fast.

## Local backend (optional)

```bash
# consuldent-service
pip install -r requirements.txt
uvicorn app.main:app --reload
```

In website `.env`:

```env
VITE_API_BASE_URL=http://localhost:8000/api/v1
```

Ensure `CORS_ORIGINS` on the backend includes `http://localhost:5173`.

## Routes

| Path | Role | Description |
|------|------|-------------|
| `/` | Public | Landing |
| `/doctor/login` · `/doctor/register` | Public | Doctor auth |
| `/doctor/dashboard` | Doctor | Calendar, clinics, invites |
| `/doctor/availability` | Doctor | Publish open slots |
| `/clinic/login` | Public | Clinic email + PIN |
| `/register/:token` | Public | Clinic invite registration |
| `/clinic/dashboard` | Clinic | Book from green calendar slots |

Full list in `consuldent-service/docs/FRONTEND_API.md`.

## Build

```bash
npm run build
npm run preview
```
