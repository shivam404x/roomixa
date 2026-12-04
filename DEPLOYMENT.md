# ROOMIXA — Production Deployment, Security & Operations Runbook

> Production hosting guide aligned with **Render Static Site (Frontend) + Render Web Service Starter / Singapore (Backend + Socket.IO) + MongoDB Atlas + Cloudinary**.

---

## 1. Hosting Architecture & Monthly Cost Estimate

| Component | Service & Tier | Estimated Cost / Month | Notes |
|---|---|---|---|
| **Frontend Hosting** | **Vercel** (`roomixa-web`, Hobby CDN) | ₹0 (`$0`) | Auto TLS, Vite build (`frontend/`), SPA rewrites, live at `https://roomixa-web.vercel.app` |
| **Backend API + Socket.IO** | **Render** Web Service (`roomixa-api`, `free` or `starter` in `singapore`) | ₹0 (`free`) or ~₹600 (`starter`) | Persistent Node + Socket.IO WebSocket server bound to `0.0.0.0:$PORT` |
| **Database** | MongoDB Atlas `M0` Cluster (`ap-south-1` Mumbai) | ₹0 (`$0`) | 512 MB persistent storage + `2dsphere` GeoJSON geospatial indexes |
| **Image Uploads** | Cloudinary Free Tier | ₹0 (`$0`) | Automatic WebP/AVIF optimization (`storeImageBuffer` in `backend/src/config/cloudinary.js`) |
| **Transactional Email** | Brevo / Resend / SMTP | ₹0 (`$0`) | Free tier up to 300 emails/day |
| **Monitoring** | UptimeRobot Free | ₹0 (`$0`) | 5-minute `GET /health` checks |
| **Custom Domain (Optional)** | `.in` / `.com` registrar (~₹600–₹1,000/yr) | ~₹50 – ₹85 | `CNAME` records + automatic Render TLS |
| **Total Estimated Monthly Cost** | | **~₹640 – ₹705 / month** *(excl. GST/bank FX)* | Within target **₹1,000/month** budget |

---

## 2. Database Setup (MongoDB Atlas)

1. Create a MongoDB Atlas cluster in **`ap-south-1` (Mumbai)** for lowest latency to users in India and low RTT to Render Singapore.
2. Create a dedicated least-privilege database user (`readWrite` on database `roomixa` only).
3. Configure **Network Access** (`0.0.0.0/0` when connecting from Render Starter outbound IPs, secured via TLS + long random database password).
4. Copy the `mongodb+srv://...` connection string into Render **`MONGODB_URI`** environment settings (never commit credentials to Git).
5. Ensure `USE_IN_MEMORY_DB=false` in production so Mongoose builds and persists all indexes (`User`, `Property`, `Society` `2dsphere`, `SavedSearch`, `Notification`, `AdminLog`, `VerificationRequest`).

### Backup & Recovery
```bash
# Create compressed production backup
mongodump --uri="$MONGODB_URI" --archive="roomixa-backup-$(date +%F).gz" --gzip

# Restore into staging or recovery cluster
mongorestore --uri="$MONGODB_URI" --archive="roomixa-backup-YYYY-MM-DD.gz" --gzip
```

---

## 3. Split Architecture Setup (Frontend on Vercel + Backend on Render)

1. **Frontend on Vercel (`roomixa-web`)**:
   - Linked to `shivam404x/roomixa` (`rootDirectory: frontend`, live at `https://roomixa-web.vercel.app`).
   - Set `VITE_API_BASE_URL` in Vercel Environment Variables to your live Render backend URL (e.g. `https://roomixa-api.onrender.com`), then trigger a redeploy.
2. **Backend on Render (`roomixa-api`)**:
   - In **Render Dashboard → New → Blueprint**, select **`shivam404x/roomixa`** (`main` branch).
   - [render.yaml](render.yaml) provisions **`roomixa-api`** on `plan: free` (no card required; upgrade to `starter` anytime for zero cold starts) in `singapore`, with `FRONTEND_URL`, `CLIENT_ORIGIN`, and `CLIENT_URL` pre-set to `https://roomixa-web.vercel.app`.
   - Paste **`MONGODB_URI`** and **`CLOUDINARY_*`** (plus optional `SMTP_*` and `GOOGLE_CLIENT_ID`) in Render Dashboard → Environment, then verify `https://<your-render-service>.onrender.com/health` returns `200 OK`.

---

## 4. Custom Domain, DNS & HTTPS Setup

> **Mandatory for GPS:** Browser `navigator.geolocation` requires `HTTPS` (`window.isSecureContext === true`).

1. **Frontend Custom Domain** (e.g. `roomixa.in` / `www.roomixa.in`):
   - Add custom domain in Render `roomixa-web` → **Settings → Custom Domains** and create the shown `ALIAS`/`ANAME` or `CNAME` DNS record at your domain registrar.
2. **Backend API Subdomain** (e.g. `api.roomixa.in`):
   - Add `api.<your-domain>` in Render `roomixa-api` → **Settings → Custom Domains** and add a `CNAME` record pointing `api` → `roomixa-api.onrender.com`.
3. **Update CORS & Frontend Base URL**:
   - Update `FRONTEND_URL` / `CLIENT_ORIGIN` / `CLIENT_URL` on `roomixa-api` to `https://<your-frontend-domain>,https://www.<your-frontend-domain>` (comma-separated, HTTPS only).
   - Update `VITE_API_BASE_URL` on `roomixa-web` to `https://api.<your-domain>` and trigger a manual rebuild.

---

## 5. Health Check, Graceful Shutdown & Smoke Verification

- **Health Endpoints**: Both `GET /health` and `GET /api/health` return `200 OK` with `dbState: "connected"`, `storage: "cloudinary" | "local"`, and `uptimeSeconds` (or `503` if MongoDB disconnects).
- **Zero-Downtime Shutdown**: `SIGINT`, `SIGTERM`, `unhandledRejection`, and `uncaughtException` invoke `registerGracefulShutdown` cleanly.
- **Post-Deploy Verification**:
  ```bash
  curl -s https://api.<your-domain>/health
  ```
  Confirm `{"success":true,"dbState":"connected","storage":"cloudinary"}`, verify React Router refresh on `/roommates`, `/room-transfer`, `/dashboard`, and verify Socket.IO connects via `wss://`.
