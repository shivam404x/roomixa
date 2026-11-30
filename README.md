# ROOMIXA — Free Roommate Discovery & Student Room Transfer Platform

**ROOMIXA** is a full-stack web application built for students, interns, and young working professionals in India to find compatible roommates and seamlessly transfer rented rooms directly without brokerage fees, paid contact unlocks, or spam.

> **100% Free Forever • Two Focused Services: `Find Roommates` & `Student Room Transfer`**

---

## Table of Contents

- [A. Problem Statement](#a-problem-statement)
- [B. Solution & Technology Stack](#b-solution--technology-stack)
- [C. How to Run the Application](#c-how-to-run-the-application)
- [D. Actors / User Roles](#d-actors--user-roles)
- [E. Actor-Wise API Documentation](#e-actor-wise-api-documentation)
- [F. Real-Time Socket.IO Events](#f-real-time-socketio-events)

---

## A. Problem Statement

### 1. Problem Definition
Every semester and hiring cycle across India (Delhi NCR, Bengaluru, Pune, Mumbai, Hyderabad, Kota, Chennai, etc.), lakhs of students and early-career professionals relocate for college, coaching, or jobs and face two recurring housing failures:
1. **Incompatible Flatmate Matching**: Finding a trustworthy roommate through random social media groups leads to mismatched budgets, food habits, sleep schedules, cleanliness expectations, or living in entirely different residential societies.
2. **Brokerage & Lease-Exit Losses (Room Transfer Gap)**: Students leaving a flat mid-lease for internships, graduation, or relocation often forfeit heavy security deposits because landlords require a replacement tenant, while incoming students pay hefty broker commissions just to discover available rooms.

### 2. Target Users & Real-World Use Case
- **College Students & Exam Aspirants**: Looking for peers from the same college/university or nearby sectors/societies with matching study routines and affordable rent budgets.
- **Working Professionals & Freelancers**: Relocating near IT parks or remote-friendly hubs who need verified roommates and transparent monthly budgets.
- **Outgoing Students (Room Transfer)**: Leaving an existing rented room/flat and wanting to hand over exact society, block, floor, rent, security deposit, and real room photos directly to an incoming peer (subject to property owner approval).
- **Platform Moderators (Admin)**: Verifying user profiles and newly submitted residential societies, handling safety reports, and keeping listings spam-free.

### 3. Why ROOMIXA Is Needed
Existing rental portals bundle unrelated services (PG marketplaces, furniture rentals, brokerage ads) and charge users just to unlock phone numbers or post listings. ROOMIXA solves this directly by focusing exclusively on **Find Roommates** and **Room Transfer** with **zero fees**, **privacy-preserving coordinates/emails**, and **society-level compatibility**.

---

## B. Solution & Technology Stack

### 1. Proposed Solution & Core Features
ROOMIXA delivers an end-to-end MERN + Socket.IO platform organized around **two core services**:

1. **Find Compatible Roommates**
   - **Smart Compatibility Engine (`0–100%`)**: Weighted scoring across Monthly Budget (`20%`), City & Localities (`20%`), Smoking & Drinking (`15%`), Food Habits (`15%`), Sleep Schedule (`10%`), Cleanliness (`10%`), and Hobbies & Preferences (`10%`).
   - **5-Tier Location Priority Ranking**:
     1. Same Society + Same Block
     2. Same Society + Different Block
     3. Nearby Society (within `5 km`, `10 km`, or `20 km` via MongoDB `2dsphere` `$near`)
     4. Same Sector / Locality
     5. Nearby Locality / Same City
   - **Automatic Browser GPS & All-India Manual Fallback**: High-accuracy browser Geolocation + OpenStreetMap Nominatim reverse geocoding calculates real Haversine straight-line distances (`X.X km away`) without ever exposing exact user latitude/longitude publicly. Includes a searchable **135+ Indian cities** + custom city combobox covering all 28 States & 8 UTs.
   - **Mandatory Professional Onboarding**: Role-specific verification fields (`Student` → College/Course/Year; `Working Professional` → Company/Designation/Work Location; `Freelancer`/`Other` → Field/Work Location).

2. **Student Room Transfer**
   - Dedicated room-handover board displaying Student Name, College/University, City, Sector, **Society/Apartment Name** (searchable & creatable), **Block Number**, Floor Number, Monthly Rent, Security Deposit, Sharing Type, Available From Date, Real Photos, and Direct Contact (WhatsApp + In-App Chat), noting clearly that final transfer is subject to property owner approval.

3. **Real-Time Connections, Messaging & Live Dashboard**
   - **5-Section Live User Dashboard**: `Recommended Roommates`, `Nearby Societies` (with `5 / 10 / 20 km` radius selector & Submit Missing Society workflow), `Roommates in Your Society`, `Nearby Room Transfers`, and `Recently Added Listings`.
   - **Real-Time Socket.IO Flow**: Instant `connection:received` and `connection:accepted` notifications, one-click **Accept & Chat**, typing indicators, unread badge counters, and in-chat room transfer sharing.
   - **Trust, Privacy & Admin Moderation**: Email verification, forgot/reset password, 5-digit Mobile OTP login, Google OAuth, user blocking, safety reporting, and Admin Console for verifying profiles, listings, reports, and user-submitted societies.

### 2. Technology Stack & Architecture Purpose

| Layer | Technologies & Libraries | How It Solves the Problem |
|---|---|---|
| **Frontend UI** | React 18, Vite 6, Tailwind CSS, React Router v6, Lucide React | Fast responsive SPA with green-and-white theme, light/dark mode, and modular pages |
| **Maps & Geolocation** | Browser Geolocation API, OpenStreetMap Nominatim, Leaflet / React-Leaflet | Real distance detection, reverse geocoding, and zero-cost open map visuals |
| **Authentication** | JWT (`jsonwebtoken`), `bcryptjs`, `@react-oauth/google`, `google-auth-library`, Mobile OTP | Multi-modal secure sign-in (Email/Password, Google OAuth, 5-digit OTP) |
| **Backend API** | Node.js (ESM), Express.js, Helmet, CORS, `express-rate-limit`, Morgan | RESTful API with security headers, rate-limiting on auth routes, and centralized error handling |
| **Database & Geospatial** | MongoDB + Mongoose (`2dsphere` GeoJSON indexes), `mongodb-memory-server` | Persistent storage for users, societies, connections, properties, chats, plus `$near` radius queries & instant dev boot |
| **Real-Time Layer** | Socket.IO (`socket.io`, `socket.io-client`) | Real-time connection alerts, live messaging, typing status, and presence updates |
| **Media & Email** | Multer + Cloudinary (with local `/uploads` fallback), Nodemailer (with dev preview fallback) | Handles avatar & room photo uploads and email verification/reset flows cleanly in both dev & production |

### 3. Project Folder Structure

```text
flatmate/
├── package.json                     # Root workspace scripts (install, dev, build, seed, test)
├── .env.example                     # Reference root environment variables
├── README.md                        # Capstone documentation & API reference
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── tests/
│   │   └── e2e_verify.mjs           # End-to-end HTTP + Socket.IO verification suite
│   └── src/
│       ├── index.js                 # HTTP server, Socket.IO & DB bootstrap
│       ├── app.js                   # Express app, security middleware & /api routes
│       ├── config/                  # db.js, env.js, cloudinary.js
│       ├── middleware/              # auth.js (protect, optionalAuth, requireAdmin), errorHandler.js
│       ├── models/                  # User, Society, Property, Connection, Conversation, Message, Report
│       ├── controllers/             # Business logic per resource
│       ├── routes/                  # Modular Express routers
│       ├── socket/                  # chatSocket.js (JWT socket auth, rooms, typing, presence)
│       └── utils/                   # compatibility.js, distance.js, locations.js, sanitize.js, seedData.js
└── frontend/
    ├── package.json
    ├── .env.example
    ├── public/                      # Static assets (e.g., login-roommates-avatar.jpg)
    └── src/
        ├── App.jsx                  # Router & context providers
        ├── context/                 # AuthContext, LocationContext, SocketContext, ThemeContext, ToastContext
        ├── data/                    # indianCities.js (36 States/UTs & 135+ cities)
        ├── services/                # api.js (Axios client & resource API modules)
        ├── utils/                   # geolocation.js
        ├── components/              # Layout, common UI (CityCombobox, LocationSelector), cards, modals
        └── pages/                   # Landing, Auth, Onboarding, Dashboard, FindFlatmates, RoomTransfer, etc.
```

---

## C. How to Run the Application

### 1. Prerequisites
- **Node.js**: `v20+` (`node -v`)
- **npm**: `v10+` (`npm -v`)
- **MongoDB**: Optional for local development! If `MONGODB_URI` is left blank (or `USE_IN_MEMORY_DB=true`), the backend automatically boots `mongodb-memory-server` and seeds sample users, societies, and room transfer listings. For production/persistent storage, use a local `mongod` or **MongoDB Atlas** cluster.

### 2. Clone Repository & Install Dependencies
```bash
git clone <your-github-repo-url>
cd flatmate
npm run install:all
```

### 3. Configure Environment Variables
Copy the example `.env` files for both backend and frontend:
```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

**`backend/.env` Variables:**
| Variable | Default / Example | Purpose |
|---|---|---|
| `PORT` | `5000` | Backend HTTP + Socket.IO port |
| `NODE_ENV` | `development` | Environment (`development`, `test`, `production`) |
| `CLIENT_URL` | `http://localhost:5173` | Allowed CORS origin(s), comma-separated |
| `USE_IN_MEMORY_DB` | `true` | Use in-memory MongoDB automatically when `true` |
| `MONGODB_URI` | *(optional)* | MongoDB connection string when `USE_IN_MEMORY_DB=false` |
| `JWT_SECRET` | *(32+ char secret)* | Signing secret for JWT auth tokens |
| `JWT_EXPIRES_IN` | `7d` | Token expiry window |
| `GOOGLE_CLIENT_ID` | *(optional)* | Google OAuth Web Client ID |
| `CLOUDINARY_*` | *(optional)* | Cloudinary credentials (falls back to `backend/uploads/`) |
| `SMTP_*`, `EMAIL_FROM` | *(optional)* | SMTP email credentials (logs preview URLs in dev if empty) |

**`frontend/.env` Variables:**
| Variable | Default | Purpose |
|---|---|---|
| `VITE_API_URL` | `http://localhost:5000/api` | Backend REST API base URL (Vite dev also proxies `/api`) |
| `VITE_SOCKET_URL` | `http://localhost:5000` | Socket.IO server URL |
| `VITE_GOOGLE_CLIENT_ID` | *(optional)* | Enables Google Sign-In button on Auth page |

### 4. Database Setup & Seeding
- **Zero-config local dev**: Leave `USE_IN_MEMORY_DB=true` in `backend/.env`; starting the backend automatically seeds 10 sample users, verified societies with geospatial coordinates, and 6 room transfer listings.
- **Persistent MongoDB**: Set `USE_IN_MEMORY_DB=false` and `MONGODB_URI=mongodb://...` in `backend/.env`, then run:
  ```bash
  npm run seed
  ```

### 5. Run Backend & Frontend Locally
Open two terminals inside `flatmate/`:

```bash
# Terminal 1 — Start Backend API & Socket.IO Server
npm run dev:backend
```
```bash
# Terminal 2 — Start Frontend Vite Dev Server
npm run dev:frontend
```

Or run the verification suite & production build check:
```bash
npm test    # Runs backend/tests/e2e_verify.mjs (API, 2dsphere, Auth, Socket.IO checks)
npm run build
```

### 6. Application Access URLs & Demo Credentials
- **Frontend Web App**: `http://localhost:5173`
- **Backend API Base**: `http://localhost:5000/api`
- **API Health Check**: `http://localhost:5000/api/health`
- **Demo Standard Member**: `aarav.sharma@roomixa.in` / `Roomixa@123`
- **Demo Admin Moderator**: `admin@roomixa.in` / `Admin@123`

---

## D. Actors / User Roles

| Actor | Role Description | Core Responsibilities & Permissions |
|---|---|---|
| **1. Visitor (Unauthenticated Guest)** | Public browser user | Browse landing page, public roommate directory (with email & exact GPS masked), browse room transfer listings & verified societies, search by city/sector/society/radius, register/login via Email, Google OAuth, or Mobile OTP. |
| **2. ROOMIXA Member (Student / Working Professional / Freelancer)** | Authenticated standard user (`role: 'user'`) | Complete multi-step onboarding (mandatory profession + location), update profile/GPS coordinates, browse 5-tier matches & live dashboard, submit missing societies (`pending`), save favourites, send/accept/reject connection requests, chat in real time with accepted matches, block & report abusive accounts/listings. |
| **3. Outgoing Student / Listing Owner** | Authenticated member posting a Room Transfer (`Property.owner`) | Post new room transfer listings (society, block, floor, rent, deposit, photos), view personal listings, edit details, mark rooms as occupied, or delete own listings; communicate directly with inquiring students. |
| **4. Admin Moderator** | Platform administrator (`role: 'admin'`) | Access `/admin` moderation console (`requireAdmin`), inspect platform metrics, verify/unverify users or suspend accounts, verify/update coordinates for user-submitted societies, restore/remove flagged room listings, and resolve/dismiss safety reports. |

---

## E. Actor-Wise API Documentation

> **Base URL**: `http://localhost:5000/api`  
> **Auth Header (for protected routes)**: `Authorization: Bearer <jwt_token>`

---

### Actor 1: Visitor / Unauthenticated Guest (Public & Auth Flows)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Verify API server health & status |
| `POST` | `/api/auth/register` | Public | Register a new account with name, email, and password |
| `POST` | `/api/auth/login` | Public | Login with email and password |
| `POST` | `/api/auth/google` | Public | Login or register using Google ID token (`credential`) |
| `POST` | `/api/auth/otp/request` | Public | Request a 5-digit mobile OTP verification code |
| `POST` | `/api/auth/otp/verify` | Public | Verify 5-digit OTP and issue JWT session |
| `POST` | `/api/auth/verify-email` | Public | Confirm email address using verification token |
| `POST` | `/api/auth/forgot-password` | Public | Request a password reset link/token |
| `POST` | `/api/auth/reset-password` | Public | Set new password using reset token |
| `GET` | `/api/matches/locations` | Public | List known Indian location catalog & societies |
| `GET` | `/api/matches/discover` | Optional Auth | Search/filter roommates by city, sector, society, budget, habits, radius |
| `GET` | `/api/users/:id` | Optional Auth | View public roommate profile & listings (private GPS/email excluded) |
| `GET` | `/api/properties` | Optional Auth | Browse available Room Transfer listings with filters & radius search |
| `GET` | `/api/properties/:id` | Optional Auth | View full room transfer listing details |
| `GET` | `/api/societies` | Public | Search registered societies by city/sector/query |
| `GET` | `/api/societies/nearby` | Public | Discover verified societies within `radiusKm` (`5`, `10`, `20`) using `$near` |

#### Example Request & Response — Register New User
`POST /api/auth/register`

```json
{
  "fullName": "Riya Verma",
  "email": "riya.verma@example.in",
  "password": "Password@123"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "_id": "6749a01b2c3d4e5f6a7b8c90",
    "fullName": "Riya Verma",
    "email": "riya.verma@example.in",
    "role": "user",
    "onboardingCompleted": false
  },
  "message": "Account created! Please check your email verification link."
}
```

#### Example Request & Response — Nearby Societies (`2dsphere` `$near`)
`GET /api/societies/nearby?lat=12.9200&lng=77.6300&radiusKm=10`

**Response (`200 OK`):**
```json
{
  "success": true,
  "hasCoordinates": true,
  "radiusKm": 10,
  "societies": [
    {
      "_id": "6749a1232c3d4e5f6a7b8c11",
      "societyName": "Purva Vantage",
      "societyKey": "purvavantage",
      "city": "Bengaluru",
      "sector": "HSR Layout",
      "verificationStatus": "verified",
      "hasCoordinates": true,
      "distanceKm": 1.4,
      "distanceLabel": "1.4 km away",
      "availableRoommatesCount": 2,
      "availableTransfersCount": 1
    }
  ]
}
```

---

### Actor 2: ROOMIXA Member (Authenticated Student / Working Professional / Freelancer)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/auth/me` | Member JWT | Fetch authenticated user profile & live notification badges (`pendingConnections`, `unreadMessages`) |
| `POST` | `/api/auth/logout` | Member JWT | Sign out current session cleanly |
| `POST` | `/api/auth/resend-verification` | Member JWT | Resend email verification token |
| `POST` | `/api/auth/change-password` | Member JWT | Update password using current password |
| `PUT` | `/api/users/profile` | Member JWT | Save onboarding/profile fields, profession details, `collegeLocation`, lifestyle & location |
| `DELETE` | `/api/users/me` | Member JWT | Permanently delete account and all personal records (`confirm: "DELETE"`) |
| `PUT` | `/api/users/location` | Member JWT | Save browser GPS coordinates (`latitude`, `longitude`, accuracy, city/sector) |
| `POST` | `/api/users/verification-request` | Member JWT | Submit verification note/student ID request (`VerificationRequest`) to Admin |
| `GET` | `/api/alerts/saved-searches` | Member JWT | List user's saved roommate & room-transfer searches |
| `POST` | `/api/alerts/saved-searches` | Member JWT | Save filter preferences & enable alerts for new matching listings |
| `PATCH` | `/api/alerts/saved-searches/:id` | Member JWT | Toggle saved search alert notifications on/off |
| `DELETE` | `/api/alerts/saved-searches/:id` | Member JWT | Delete a saved search |
| `GET` | `/api/alerts/notifications` | Member JWT | Fetch notifications (`saved_search_match`, `listing_approved`, `listing_rejected`, `transfer_workflow`) |
| `PATCH` | `/api/alerts/notifications/read` | Member JWT | Mark one or all notifications as read |
| `GET` | `/api/users/saved` | Member JWT | List saved favourite roommate profiles |
| `POST` | `/api/users/save/:id` | Member JWT | Toggle save/unsave on a roommate profile |
| `GET` | `/api/users/saved-properties` | Member JWT | List bookmarked room transfer listings |
| `POST` | `/api/users/save-property/:id` | Member JWT | Toggle bookmark on a room transfer listing |
| `GET` | `/api/users/blocked` | Member JWT | List blocked users |
| `POST` | `/api/users/block/:id` | Member JWT | Block a user (hides profiles & blocks messaging) |
| `DELETE` | `/api/users/block/:id` | Member JWT | Unblock a user |
| `GET` | `/api/matches/dashboard` | Member JWT | Fetch 5 live dashboard sections + profile/activity KPIs |
| `POST` | `/api/societies` | Member JWT | Submit a missing residential society (`verificationStatus: 'pending'`) |
| `GET` | `/api/connections` | Member JWT | List `incoming`, `accepted`, and `outgoing` connection requests |
| `POST` | `/api/connections` | Member JWT | Send a connection request (or auto-accept mutual requests) |
| `PATCH` | `/api/connections/:id` | Member JWT | Accept (`accept`) or decline (`reject`) an incoming request; accepting opens conversation |
| `DELETE` | `/api/connections/:id` | Member JWT | Withdraw outgoing or remove existing connection |
| `GET` | `/api/messages/conversations` | Member JWT | List active conversations with unread counts |
| `POST` | `/api/messages/conversations` | Member JWT | Start or fetch a 1:1 conversation (connected flatmates or property inquiry) |
| `GET` | `/api/messages/conversations/:id/messages` | Member JWT | Fetch chat history & reset unread counter |
| `POST` | `/api/messages/conversations/:id/messages` | Member JWT | Send a text message or shared room transfer card (`property_share`) |
| `POST` | `/api/reports` | Member JWT | Report a suspicious user or listing for admin review |
| `POST` | `/api/uploads/single` | Member JWT | Upload a single profile avatar (`multipart/form-data`, field: `image`) |
| `POST` | `/api/uploads/multiple` | Member JWT | Upload up to 8 room transfer photos (`multipart/form-data`, field: `images`) |

#### Example Request & Response — Complete Onboarding Profile
`PUT /api/users/profile`

```json
{
  "age": 22,
  "gender": "Female",
  "professionStatus": "Student",
  "college": "IIT Delhi",
  "course": "B.Tech CSE",
  "yearOfStudy": "3rd Year",
  "city": "New Delhi",
  "sector": "Hauz Khas",
  "societyName": "Sukhdev Apartments",
  "block": "Block B",
  "budgetMin": 9000,
  "budgetMax": 16000,
  "foodPreference": "Vegetarian",
  "smoking": "Never",
  "drinking": "Never",
  "sleepSchedule": "Early Bird",
  "cleanliness": "Neat Freak",
  "onboardingCompleted": true
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "user": {
    "_id": "6749a01b2c3d4e5f6a7b8c90",
    "fullName": "Riya Verma",
    "professionStatus": "Student",
    "college": "IIT Delhi",
    "course": "B.Tech CSE",
    "city": "New Delhi",
    "sector": "Hauz Khas",
    "societyName": "Sukhdev Apartments",
    "block": "Block B",
    "onboardingCompleted": true
  }
}
```

#### Example Request & Response — Send Connection Request & Accept to Chat
`POST /api/connections`

```json
{
  "recipientId": "6749a1112c3d4e5f6a7b8c22",
  "introMessage": "Hi! Also studying near Hauz Khas and looking for a quiet 2BHK roommate."
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Connection request sent.",
  "connection": {
    "_id": "6749a9992c3d4e5f6a7b8c33",
    "status": "pending",
    "introMessage": "Hi! Also studying near Hauz Khas and looking for a quiet 2BHK roommate."
  },
  "connectionStatus": "pending_sent"
}
```

`PATCH /api/connections/6749a9992c3d4e5f6a7b8c33`

```json
{
  "action": "accept"
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "message": "Connection accepted! You can now chat.",
  "connection": {
    "_id": "6749a9992c3d4e5f6a7b8c33",
    "status": "accepted"
  },
  "conversationId": "6749b2222c3d4e5f6a7b8c44"
}
```

---

### Actor 3: Outgoing Student / Listing Owner (Room Transfer Operations)

> Any authenticated ROOMIXA member can post and manage their own **Room Transfer** listings (`owner` ownership enforced server-side on updates/deletes).

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `POST` | `/api/properties` | Member JWT | Create a Room Transfer listing (`draft`, `pending_verification`, or `available`; Society & Block required) |
| `GET` | `/api/properties/mine` | Owner JWT | List all room transfer listings posted by the logged-in user |
| `PUT` | `/api/properties/:id` | Owner JWT | Update rent, block, floor, availability, photos, or status (`draft` / `available` / `reserved` / `occupied`) |
| `POST` | `/api/properties/:id/enquire` | Member JWT | Record room transfer enquiry, advance workflow stage, and open chat with outgoing resident |
| `PATCH` | `/api/properties/:id/workflow` | Owner/Candidate JWT | Advance 7-stage transfer workflow & `ownerApprovalStatus` (requires owner approval before handover/transfer) |
| `POST` | `/api/properties/:id/renew` | Owner JWT | Renew active/expired room transfer listing validity (`+7` to `+60` days) |
| `DELETE` | `/api/properties/:id` | Owner JWT | Permanently remove own listing |

#### Example Request & Response — Post a Room Transfer Listing
`POST /api/properties`

```json
{
  "title": "Single Room Transfer in Purva Vantage (Block B)",
  "description": "Sunny furnished room available for immediate transfer near HSR Layout tech parks.",
  "studentName": "Riya Verma",
  "college": "IIT Delhi",
  "country": "India",
  "state": "Karnataka",
  "city": "Bengaluru",
  "sector": "HSR Layout",
  "locality": "HSR Layout",
  "societyName": "Purva Vantage",
  "blockNumber": "Block B",
  "floorNumber": "3rd Floor",
  "propertyType": "2BHK",
  "sharingType": "Single Occupancy",
  "monthlyRent": 16500,
  "securityDeposit": 35000,
  "preferredGender": "Female",
  "availableFrom": "2026-12-01"
}
```

**Response (`201 Created`):**
```json
{
  "success": true,
  "message": "Room transfer listing published!",
  "property": {
    "_id": "6749c4442c3d4e5f6a7b8c55",
    "category": "room_transfer",
    "societyName": "Purva Vantage",
    "blockNumber": "Block B",
    "monthlyRent": 16500,
    "status": "available"
  }
}
```

---

### Actor 4: Admin Moderator (`role: 'admin'`)

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/admin/stats` | Admin JWT | Get live counts (`totalUsers`, `verifiedUsers`, `pendingVerifications`, `activeListings`, `openReports`) |
| `GET` | `/api/admin/reports` | Admin JWT | List moderation reports (filter by `status`) |
| `PATCH` | `/api/admin/reports/:id` | Admin JWT | Resolve/dismiss a report and optionally suspend user or remove flagged listing |
| `GET` | `/api/admin/users` | Admin JWT | List platform users and verification queue |
| `PATCH` | `/api/admin/users/:id` | Admin JWT | Update user `verificationStatus`, `accountStatus` (`active`/`suspended`), or `role` |
| `GET` | `/api/admin/properties` | Admin JWT | List all room transfer listings across statuses |
| `PATCH` | `/api/admin/properties/:id` | Admin JWT | Approve (`available`), reject (`rejected`), flag (`flagged`), or remove (`removed`) a listing with optional `moderationNote` |
| `GET` | `/api/admin/societies` | Admin JWT | List registered and user-submitted societies (`pending`, `verified`, `unverified`) |
| `PATCH` | `/api/admin/societies/:id` | Admin JWT | Verify a submitted society and attach/update GeoJSON coordinates & sector |
| `GET` | `/api/admin/verifications` | Admin JWT | Review student ID / identity verification requests (`pending`, `approved`, `rejected`) |
| `PATCH` | `/api/admin/verifications/:id` | Admin JWT | Approve or reject a verification request with audit logging & notification |
| `GET` | `/api/admin/logs` | Admin JWT | View recent `AdminLog` moderation audit entries |

#### Example Request & Response — Verify a User-Submitted Society
`PATCH /api/admin/societies/6749d5552c3d4e5f6a7b8c66`

```json
{
  "verificationStatus": "verified",
  "latitude": 12.9051,
  "longitude": 77.6245
}
```

**Response (`200 OK`):**
```json
{
  "success": true,
  "society": {
    "_id": "6749d5552c3d4e5f6a7b8c66",
    "societyName": "Salarpuria Greenage",
    "city": "Bengaluru",
    "sector": "Bommanahalli",
    "verificationStatus": "verified",
    "latitude": 12.9051,
    "longitude": 77.6245
  }
}
```

---

## F. Real-Time Socket.IO Events

Socket connections authenticate via JWT (`auth: { token }`) and automatically join personal room `user:<userId>`.

| Event | Direction | Trigger & Payload Summary |
|---|---|---|
| `presence:online` | Server → All | Broadcasts active user ID array on connect/disconnect |
| `connection:received` | Server → Recipient | Emitted when a user sends a connection request (`{ connectionId, requester, introMessage }`) |
| `connection:accepted` | Server → Requester | Emitted on acceptance or mutual interest (`{ connectionId, byUser, conversationId }`) |
| `connection:updated` | Server → Participants | Keeps connection tabs & badge counts synced on accept/reject/remove |
| `conversation:join` / `leave` | Client → Server | Joins or leaves room `conversation:<conversationId>` after participant verification |
| `typing:start` / `typing:stop` | Client ↔ Conversation Room | Real-time typing indicator between connected users |
| `message:new` | Server → Conversation Room | Delivers new text or `property_share` messages live |
| `conversation:updated` | Server → Other Participant | Updates conversation preview & unread message badge live |
| `notification:new` | Server → User Room | Pushes saved search matches, listing approval/rejection, and transfer workflow updates live |

---

## G. Production Deployment, Monitoring & Cost Blueprint (`<= ₹1,000/month`)

ROOMIXA includes production deployment infrastructure and operational guides:
- **Render Blueprint**: [render.yaml](render.yaml) configures `roomixa-api` (Node + Socket.IO + `/api/health`) and `roomixa-web` (Vite static CDN with SPA rewrites and security headers).
- **Operations & DNS/HTTPS Runbook**: [DEPLOYMENT.md](DEPLOYMENT.md) covers MongoDB Atlas `M0` indexing, custom domain `CNAME`/TLS configuration (required for browser HTTPS GPS), `mongodump` backup scripts, UptimeRobot `/api/health` monitoring, `SIGINT`/`SIGTERM` graceful shutdown, and keeping total monthly infrastructure cost `<= ₹1,000/month`.
