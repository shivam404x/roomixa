# FlatMate — Architecture, Folder Structure, Database Design & UI Plan

## 1. Product Philosophy
FlatMate is a 100% free, zero-brokerage, ad-free Indian flatmate and shared-housing discovery platform built for students, bachelors, and working professionals across major Indian cities.

---

## 2. System Architecture

```
+-------------------------------------------------------------------+
|                        Frontend (React + Vite)                    |
|  Tailwind CSS (Light/Dark) | React Router | Leaflet/OSM | Lucide  |
|  AuthContext | ThemeContext | SocketContext | Axios API Client    |
+------------------------+------------------------+-----------------+
                         | HTTPS / REST JSON      | WebSocket (Socket.IO)
                         v                        v
+-------------------------------------------------------------------+
|                   Backend (Node.js + Express.js)                  |
|  JWT Auth Middleware | Validation (Zod/Express) | Rate Limiter    |
|  Controllers: Auth, Users, Match, Connections, Properties,        |
|               Messages, Reports, Admin, Uploads                   |
|  Services: Compatibility Engine, Email/Token Service, Cloudinary  |
+------------------------+------------------------+-----------------+
                         | Mongoose ODM           | Media API
                         v                        v
+----------------------------------+    +---------------------------+
|            MongoDB               |    |   Cloudinary (Free Tier)  |
|  Users, Properties, Connections, |    |   (+ Local Disk Fallback) |
|  Conversations, Messages, Reports|    +---------------------------+
+----------------------------------+
```

---

## 3. Folder Structure

```text
flatmate/
├── .env.example
├── package.json                  # Root helper scripts (dev, build, seed, start)
├── README.md                     # Complete setup, env, & deployment guide
├── ARCHITECTURE.md               # System design, schemas, and UI blueprint
│
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── uploads/                  # Local fallback media storage (gitignored)
│   └── src/
│       ├── index.js              # Express + HTTP + Socket.IO entrypoint
│       ├── app.js                # Express middleware, routes, static uploads, error handler
│       ├── config/
│       │   ├── db.js             # MongoDB connection (Atlas/local + in-memory fallback option)
│       │   ├── env.js            # Validated env config
│       │   └── cloudinary.js     # Cloudinary + Multer upload helper
│       ├── models/
│       │   ├── User.js
│       │   ├── Property.js
│       │   ├── Connection.js
│       │   ├── Conversation.js
│       │   ├── Message.js
│       │   └── Report.js
│       ├── middleware/
│       │   ├── auth.js           # JWT verification, optionalAuth, requireVerified, requireAdmin
│       │   ├── errorHandler.js   # Centralized error formatter
│       │   └── validate.js       # Request payload validation helpers
│       ├── utils/
│       │   ├── compatibility.js  # Weighted 0-100% smart matching & breakdown engine
│       │   ├── sanitize.js       # Strip private fields (email, tokens, blockedIds)
│       │   ├── email.js          # Nodemailer / dev-preview email dispatch
│       │   └── seedData.js       # Realistic Indian cities, flatmates, & properties seeder
│       ├── routes/
│       │   ├── auth.routes.js
│       │   ├── user.routes.js
│       │   ├── match.routes.js
│       │   ├── connection.routes.js
│       │   ├── property.routes.js
│       │   ├── message.routes.js
│       │   ├── report.routes.js
│       │   ├── upload.routes.js
│       │   └── admin.routes.js
│       ├── controllers/
│       │   ├── auth.controller.js
│       │   ├── user.controller.js
│       │   ├── match.controller.js
│       │   ├── connection.controller.js
│       │   ├── property.controller.js
│       │   ├── message.controller.js
│       │   ├── report.controller.js
│       │   ├── upload.controller.js
│       │   └── admin.controller.js
│       └── socket/
│           └── chatSocket.js     # Socket.IO JWT auth, rooms, typing, online status, messages
│
└── frontend/
    ├── package.json
    ├── .env.example
    ├── index.html
    ├── vite.config.js
    ├── tailwind.config.js
    ├── postcss.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx               # All 14 routes + protected/admin/onboarding guards
        ├── index.css             # Tailwind + custom animations + dark mode tokens
        ├── data/
        │   └── indianCities.js   # Cities, localities, coordinates, amenities, interests
        ├── services/
        │   └── api.js            # Axios instance with JWT interceptor & API modules
        ├── context/
        │   ├── ThemeContext.jsx
        │   ├── AuthContext.jsx
        │   ├── SocketContext.jsx
        │   └── ToastContext.jsx
        ├── components/
        │   ├── layout/
        │   │   ├── Navbar.jsx
        │   │   ├── AppShell.jsx
        │   │   └── Footer.jsx
        │   ├── common/
        │   │   ├── Badge.jsx
        │   │   ├── CompatibilityRing.jsx
        │   │   ├── EmptyState.jsx
        │   │   ├── Modal.jsx
        │   │   ├── SkeletonCard.jsx
        │   │   ├── ImageUploader.jsx
        │   │   ├── MapView.jsx   # Leaflet + OpenStreetMap discovery & picker
        │   │   └── ReportModal.jsx
        │   ├── flatmates/
        │   │   ├── FlatmateCard.jsx
        │   │   └── FlatmateFilters.jsx
        │   └── flats/
        │       ├── PropertyCard.jsx
        │       └── PropertyFilters.jsx
        └── pages/
            ├── LandingPage.jsx
            ├── AuthPage.jsx          # Login, Signup, Google Auth, Forgot/Reset, Verify Email
            ├── OnboardingPage.jsx    # Multi-step profile setup
            ├── DashboardPage.jsx
            ├── FindFlatmatesPage.jsx
            ├── FindFlatsPage.jsx
            ├── FlatmateProfilePage.jsx
            ├── PropertyDetailsPage.jsx
            ├── MessagesPage.jsx
            ├── ConnectionsPage.jsx
            ├── MyListingsPage.jsx    # Manage listings + Create/Edit flat modal/page
            ├── SavedProfilesPage.jsx
            ├── SettingsPage.jsx
            └── AdminDashboardPage.jsx
```

---

## 4. MongoDB Database Design

### `User`
- Auth & Role: `email` (unique, private), `passwordHash` (private), `googleId`, `role` (`user` | `admin`), `isEmailVerified`, `emailVerifyToken`, `resetPasswordToken`, `resetPasswordExpires`
- Trust & Safety: `verificationStatus` (`unverified` | `pending` | `verified`), `verificationNote`, `accountStatus` (`active` | `suspended`), `blockedUsers: [ObjectId]`, `savedProfiles: [ObjectId]`
- Onboarding / Profile: `onboardingCompleted`, `fullName`, `avatar`, `age`, `gender` (`Male` | `Female` | `Non-Binary` | `Prefer not to say`), `professionStatus` (`Student` | `Working Professional` | `Freelancer` | `Exam Aspirant`), `organization` (college/company), `bio`
- Location & Budget: `city`, `preferredLocalities: [String]`, `budgetMin`, `budgetMax`, `moveInTimeline`
- Lifestyle: `foodPreference` (`Vegetarian` | `Non-Vegetarian` | `Eggetarian` | `Vegan` | `Jain`), `smoking` (`Never` | `Occasionally` | `Regularly`), `drinking` (`Never` | `Socially` | `Regularly`), `sleepSchedule` (`Early Bird` | `Night Owl` | `Flexible`), `cleanliness` (`Neat Freak` | `Moderately Tidy` | `Relaxed`), `hobbies: [String]`
- Roommate Preferences: `preferredGender` (`Any` | `Male` | `Female` | `Non-Binary`), `preferredProfession` (`Any` | `Student` | `Working Professional`), `preferredFood` (`Any` | `Vegetarian Only` | `No Preference`), `preferredTraits: [String]`, `lookingFor` (`flatmate_and_flat` | `flatmate_only` | `have_flat_need_flatmate`)
- Indexes: `{ city: 1, accountStatus: 1, onboardingCompleted: 1 }`, `{ budgetMin: 1, budgetMax: 1 }`

### `Property`
- Owner: `owner: ObjectId(User)`
- Core Info: `title`, `description`, `propertyType` (`1BHK` | `2BHK` | `3BHK` | `4BHK+` | `Studio` | `Shared Flat` | `PG / Co-living`), `furnishing` (`Fully Furnished` | `Semi-Furnished` | `Unfurnished`)
- Financials: `monthlyRent`, `securityDeposit`, `maintenanceCharges`, `zeroBrokerage: true`
- Capacity: `totalRooms`, `availableRooms`, `occupancyType` (`Private Room` | `Shared Room` | `Entire Flat`), `preferredGender` (`Any` | `Male` | `Female`), `availableFrom: Date`
- Location: `city`, `locality`, `address`, `landmark`, `coordinates: { lat, lng }`, `nearbyFacilities: [String]`
- Media & Amenities: `images: [{ url, publicId }]`, `amenities: [String]`
- Moderation: `status` (`available` | `occupied` | `flagged` | `removed`), `viewsCount`
- Indexes: `{ city: 1, status: 1, monthlyRent: 1 }`, `{ owner: 1 }`

### `Connection`
- `requester: ObjectId(User)`, `recipient: ObjectId(User)`
- `status`: `pending` | `accepted` | `rejected`
- `introMessage: String`
- `respondedAt: Date`
- Unique Compound Index: `{ requester: 1, recipient: 1 }`

### `Conversation`
- `participants: [ObjectId(User)]` (2 users)
- `participantKey: String` (sorted IDs joined by `:`, unique)
- `relatedProperty: ObjectId(Property)` (optional)
- `lastMessage: { text, sender, createdAt, type }`
- `unreadCounts: Map<String, Number>`

### `Message`
- `conversation: ObjectId(Conversation)`
- `sender: ObjectId(User)`
- `type`: `text` | `property_share`
- `text: String`
- `sharedProperty: ObjectId(Property)`
- `readBy: [ObjectId(User)]`

### `Report`
- `reporter: ObjectId(User)`
- `targetType`: `user` | `property`
- `targetUser: ObjectId(User)`
- `targetProperty: ObjectId(Property)`
- `reason`, `details`
- `status`: `open` | `reviewing` | `resolved` | `dismissed`
- `adminNotes`, `reviewedBy: ObjectId(User)`

---

## 5. Smart Compatibility Engine (0–100%)
Weighted breakdown computed dynamically per viewer/candidate pair:
- **Budget Overlap (20%)**: Overlap ratio between `[budgetMin, budgetMax]` ranges.
- **Location Match (20%)**: Same city (10%) + overlapping preferred localities (10%).
- **Lifestyle Alignment (15%)**: Smoking + drinking compatibility.
- **Food Habits (15%)**: Direct or compatible dietary preference & preferredFood rule.
- **Sleep Schedule (10%)**: Exact match or `Flexible`.
- **Cleanliness Habits (10%)**: Exact or adjacent tier.
- **Shared Interests & Preferences (10%)**: Jaccard/overlap on hobbies + preferred gender/profession alignment.

---

## 6. UI/UX Plan
- **Palette**: Warm coral/terracotta primary (`#F43F5E` / `#E11D48` Airbnb-inspired warmth) + deep indigo/slate (`#0F172A`, `#1E293B`) + emerald trust badges (`#10B981`) + crisp light surfaces (`#FAFAFA`) & true dark slate (`#090D16`).
- **Typography**: `Plus Jakarta Sans` / `Inter` for clean SaaS readability.
- **14 Routes**: Landing, Auth (+Forgot/Reset/Verify), Onboarding, Dashboard, Find Flatmates, Find Flats, Flatmate Profile, Property Details, Messages, My Connections, My Listings, Saved Profiles, Settings, Admin Dashboard.
