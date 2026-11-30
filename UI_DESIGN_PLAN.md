# FlatMate — Original White & Green Marketplace UI Design & Page Structure

## 1. Visual Identity & Design System
- **Color Palette (Original Real-Estate & Student Trust Aesthetic)**:
  - **Canvas**: Crisp White `#FFFFFF` & Soft Off-White `#F8FAFC` (Light-first marketplace; Dark mode `#090D16` supported via toggle).
  - **Primary Green**: Emerald `#059669` (hover `#047857`), Mint Tint `#ECFDF5` / `#D1FAE5` for badges, active category pills, and Zero Brokerage indicators.
  - **Text Hierarchy**: Slate `#0F172A` headings, `#475569` body, `#64748B` metadata.
  - **Trust & Action Accents**:
    - `Verified Student`: Mint/Emerald shield badge (`#059669`)
    - `Verified Property`: Teal/Sky shield badge (`#0D9488`)
    - `Zero Brokerage`: Crisp Green pill (`₹0 Brokerage • Free`)
    - `Room Transfer`: Indigo-Emerald badge (`Student Room Transfer`)
- **Typography**: `Plus Jakarta Sans` — clean geometric headings, crisp tabular numbers for INR rents (`₹14,500/mo`).

## 2. Main Navigation Structure
Top single-row responsive marketplace bar:
1. **All Listings** (`/listings`)
2. **Find Flats** (`/flats`)
3. **Find Rooms** (`/rooms`)
4. **Find Roommates** (`/flatmates`)
5. **PG** (`/pg`)
6. **Student Zone** (`/student-zone`)
7. **Room Transfer** (`/room-transfer`)

Right-side utility controls:
- **Saved** (`/saved`)
- **Messages** (`/messages` with unread count)
- **Post Free** (`/my-listings` or Room Transfer modal)
- **Login / Profile** (`/login` Mobile OTP + Profile Menu)

## 3. Page-by-Page Architecture
1. **Landing Page (`/`)**: Hero search bar with category switcher (`All Listings`, `Flats`, `Rooms`, `Roommates`, `PG`, `Student Zone`, `Room Transfer`), campus/city quick chips, featured Student Room Transfers, featured Flats & PGs, and 100% Free Guarantee strip.
2. **All Listings / Flats / Rooms / PG (`/listings`, `/flats`, `/rooms`, `/pg`)**: Shared marketplace view with sticky top search + expandable **Advanced Filters** (`College / University`, `Sector / Locality`, `Society / Apartment`, `Block`, `Monthly Budget`, `Room Type`, `Gender Preference`, `Availability Date`) + Grid / OpenStreetMap toggle.
3. **Student Room Transfer (`/room-transfer`)**: Dedicated campus transfer marketplace where outgoing students post rooms they are vacating. Cards prominently show Student Name + Avatar, College/University, City & Locality, Society Name, Block & Floor Number, Rent, Deposit, Sharing Type, Available From Date, Real Room Photos, Verified Student/Property badges, Save, WhatsApp, In-App Chat, and Report. Includes a one-click **"Post Room Transfer (Free)"** form.
4. **Student Zone (`/student-zone`)**: Campus-first hub grouping verified student flatmates, student-friendly rooms/PGs, and active campus Room Transfers filtered by College/University.
5. **Find Roommates (`/flatmates`) & Profile (`/flatmates/:id`)**: White & green flatmate cards with compatibility %, budget, college/company, lifestyle tags, Connect, Save, WhatsApp/Chat (once connected).
6. **Property / Transfer Details (`/flats/:id`)**: High-res photo gallery, complete Society/Block/Floor/College breakdown, Zero Brokerage guarantee, OpenStreetMap location, Owner/Student card with Verified badge, Direct Student Contact (WhatsApp + In-App Chat), Save & Report.
7. **Mobile OTP Login & Onboarding (`/login`, `/onboarding`)**: Original split-screen Mobile OTP login (`+91` phone input -> 6-digit OTP verify with dev preview OTP + optional Email/Google tab) leading straight into a 3-step student/professional profile onboarding wizard.
8. **Saved, Connections, Messages, My Listings, Settings & Admin**: Full workflow parity with white & green styling.
