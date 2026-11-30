# ROOMIXA — Production Deployment, Security & Operations Runbook

> Designed for a **100% free-to-user** Indian startup footprint operating under **₹1,000/month** infrastructure spend.

---

## 1. Monthly Infrastructure Budget (`<= ₹1,000/month`)

| Component | Recommended Tier | Monthly Cost | Notes |
|---|---|---|---|
| **Frontend Hosting** | Render Static Site or Vercel Hobby | ₹0 | Auto TLS, CDN edge caching, SPA rewrites |
| **Backend API + Socket.IO** | Render Web Service Free (`₹0`) or Starter (`~₹600`) | ₹0 – ₹600 | Supports HTTP + WebSockets + `/api/health` |
| **Database** | MongoDB Atlas `M0` Shared Cluster | ₹0 | 512 MB storage, `2dsphere` GeoJSON indexes supported |
| **Image Uploads** | Cloudinary Free Tier | ₹0 | 25 credits/mo (storage + bandwidth) |
| **Transactional Email** | Brevo / Resend / Gmail App SMTP | ₹0 | Up to 300 emails/day free |
| **Uptime Monitoring** | UptimeRobot Free | ₹0 | 5-minute `/api/health` checks & email alerts |
| **Custom Domain (.in)** | Registrar annual plan (~₹900–₹1,000/yr) | ~₹85 | Free DNS + Let's Encrypt HTTPS certificates |
| **Total Estimated Spend** | | **₹85 – ₹685 / month** | Well below ₹1,000/month |

---

## 2. Database Setup (MongoDB Atlas M0)

1. Create a free `M0` cluster in the Mumbai (`ap-south-1`) region for lowest latency across India.
2. Create a dedicated least-privilege database user (`readWrite` on the `roomixa` database only).
3. Configure Network Access (`0.0.0.0/0` only if backend outbound IPs rotate on Render Free/Starter, paired with a strong random password and TLS connection string).
4. Set `MONGODB_URI` in backend secrets (never commit `.env` files to Git).
5. Ensure `USE_IN_MEMORY_DB=false` in production so Mongoose builds persistent indexes (`users`, `properties`, `societies` `2dsphere`, `savedsearches`, `notifications`, `adminlogs`, `verificationrequests`).

---

## 3. Deploy with `render.yaml`

1. Push the repository containing `render.yaml` to GitHub.
2. In Render Dashboard → **New → Blueprint**, select the repository.
3. Render provisions:
   - `roomixa-api` (Node web service in `backend/`, health check `/api/health`)
   - `roomixa-web` (Static Vite SPA in `frontend/`, rewrite `/* -> /index.html`)
4. Populate required secret environment variables (`MONGODB_URI`, `CLIENT_URL`, `VITE_API_URL`, `VITE_SOCKET_URL`, `CLOUDINARY_*`, `SMTP_*`, optional `SMS_PROVIDER_API_KEY`).

---

## 4. Custom Domain, DNS & HTTPS Configuration

> **Mandatory for GPS:** Browser `navigator.geolocation` requires a **secure HTTPS context** in production (`window.isSecureContext === true`). Never serve the production frontend over plain HTTP.

1. **Frontend DNS**: Add a `CNAME` record (`app` or `www` → Render/Vercel static target) and attach the custom domain in the hosting dashboard for automatic Let's Encrypt TLS.
2. **Backend API DNS**: Add a `CNAME` record (`api` → `roomixa-api.onrender.com`) so both REST (`/api`) and Socket.IO WebSockets run over `https://` / `wss://`.
3. **CORS Lock**: Set `CLIENT_URL` on the backend strictly to your production frontend origin(s), comma-separated (never `*`).

---

## 5. Backups & Data Safety

Because `M0` clusters do not include continuous cloud snapshots, run a scheduled weekly/daily `mongodump` backup via GitHub Actions cron or local admin terminal:

```bash
mongodump --uri="$MONGODB_URI" --archive="roomixa-backup-$(date +%F).gz" --gzip
```

Store encrypted backup archives outside the source repository (e.g., private S3/B2 bucket or encrypted offline storage), and test restores quarterly onto a staging cluster.

---

## 6. Monitoring, Rate Limits & Graceful Shutdown

- **Health Check Endpoint**: `GET /api/health` returns HTTP `200` with `dbState: "connected"` and `uptimeSeconds` when MongoDB is healthy, or `503` if disconnected.
- **External Ping**: Point UptimeRobot (5-minute interval) at `https://<your-api-domain>/api/health`.
- **Rate Limits**: `authLimiter` caps `/api/auth` (`120` requests / 15 min per IP with `trust proxy` enabled); `apiLimiter` protects general `/api` routes (`600` requests / 15 min).
- **Zero-Downtime Shutdown**: `SIGINT` and `SIGTERM` trigger `registerGracefulShutdown` (`backend/src/utils/shutdown.js`) to close Socket.IO, drain active HTTP connections, and disconnect MongoDB cleanly within 10s.
- **SMS Guard**: In `NODE_ENV=production`, `/api/auth/otp/request` enforces `SMS_PROVIDER_API_KEY` presence (returning `501` instead of silently logging OTPs or accruing unconfigured SMS charges). Email verification & Google Sign-In remain free primary auth channels.

---

## 7. Post-Deploy Smoke Verification

1. `curl -s https://<api-domain>/api/health` → verify `"success": true` and `"dbState": "connected"`.
2. Open `https://<web-domain>` on desktop/mobile and confirm:
   - Browser prompts for HTTPS GPS permission cleanly and falls back to manual City/Sector selection if denied.
   - Roommates (`/roommates`) and Room Transfers (`/room-transfer`) load live seeded/registered data with zero console or CORS errors.
   - Socket.IO chat & real-time notifications connect (`wss://`).
   - Admin moderation (`/admin`) logs actions in `AdminLog`.
