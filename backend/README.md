# ROOMIXA Backend API & Socket.IO Service

Independent Node.js + Express + MongoDB + Socket.IO server for **ROOMIXA**.

## Quick Start (Standalone)
```bash
npm install
cp .env.example .env
npm run dev       # Development watch mode on http://localhost:5000
npm start         # Production start
npm test          # Full E2E integration & Socket.IO verification
```

## Required Environment Variables
See `.env.example` for database (`MONGODB_URI`), auth (`JWT_SECRET`, `GOOGLE_CLIENT_ID`), CORS (`CLIENT_URL`), image uploads (`CLOUDINARY_*`), SMTP (`SMTP_*`), and compatibility weights (`COMPAT_WEIGHT_*`).
