# QueueLess – Smart Queue Management System

A simple, clean, beginner-friendly web application that helps hospitals and banks manage customer queues digitally with separate token sequences, live tracking, counter controls, public display boards, and printable QR-code tickets.

**Live Website:** [https://unique-pudding-1932a6.netlify.app/](https://unique-pudding-1932a6.netlify.app/)

---

## Problem Statement

Long physical queues in hospitals and banks waste visitors' time, create crowding in waiting areas, and make it hard for staff to organize walk-in and online customers efficiently. Elderly and first-time visitors also struggle with complicated booking portals.

## Objectives

- Provide a simple, easy-to-read digital token system for **Hospital** and **Bank** visitors.
- Keep Hospital (`H001+`) and Bank (`B001+`) queues completely separate so tokens never mix.
- Allow both online visitors and reception staff (walk-ins) to generate tokens in the same queue.
- Give customers a printable ticket with a QR code and live mobile tracking page.
- Give staff straightforward counter controls (`CALL NEXT`, `RECALL`, `SKIP`, `COMPLETE`) and an administrator dashboard.
- Give visitors clear lobby display boards with an optional gentle chime on new calls.

---

## Features

- **Simple Homepage (`/`):** Two clear division cards — **City Care Multispeciality Hospital** and **City First Bank** — plus a 5-step **How It Works** guide.
- **Hospital & Bank Token Kiosks (`/hospital`, `/bank`):**
  - **Hospital (5 Departments):** General Consultation, Dental Department, Eye Department, Pharmacy, Billing and Payment → tokens `H001`, `H002`, `H003`...
  - **Bank (6 Services):** Cash Deposit, Cash Withdrawal, Account Enquiry, Passbook Update, Loan Enquiry, New Account Opening → tokens `B001`, `B002`, `B003`...
  - Supports both **Online Customer** and **Reception (Walk-in)** token types in the same queue.
- **Digital Token Ticket & QR Code:** Displays token number, department/service, people ahead, estimated waiting time (`people ahead × average service time`), issued date & time, status, a scannable QR code (`qrcode.react`), and a **Print Ticket** button (`window.print()`).
- **Live Token Tracking (`/track`, `/track/:tokenId`):** Customers can search by token number (e.g., `H001` or `B001`) or scan the ticket QR code to view live status (`WAITING`, `NOW SERVING`, `COMPLETED`, `CANCELLED`), issued date & time, people ahead, and estimated wait.
- **Counter Management (`/counters`, `/counter/hospital/:id`, `/counter/bank/:id`):** Separate **Hospital Counter 01–03** and **Bank Counter 01–03** desks, each with four main buttons: **`CALL NEXT`**, **`RECALL`**, **`SKIP`**, and **`COMPLETE`**.
- **Public Display Boards (`/display`, `/display/hospital`, `/display/bank`):** Separate full-screen **NOW SERVING** boards displaying the current token, counter number, **Next Three Tokens**, live date & time, fullscreen toggle, and an optional gentle Web Audio chime (`Beep On` / `Muted` and `Test Beep`).
- **Admin Dashboard (`/admin`):** Separate **HOSPITAL MANAGEMENT** and **BANK MANAGEMENT** tabs, walk-in token issuer, 5 summary cards, live queue table, optional toggleable Chart.js bar chart, `Load Demo Data`, and `Reset Queue` (archives previous tokens in `history/`).
- **Dual Storage Modes:**
  - **Demo Mode** (default when Firebase environment variables are not configured): stores data in `localStorage` and syncs across open tabs on the same browser via `BroadcastChannel`.
  - **Firebase Live Mode** (when configured and connected with valid rules & auth): syncs live across devices using Firebase Realtime Database and atomic `runTransaction` updates.
- **Optional Staff Authentication & Security Rules:** Includes a Staff Sign-In gate (`src/components/StaffAuthGate.jsx`) for Firebase Live Mode and locked-down rules (`database.rules.json`).
- **Responsive Design:** Adapts for desktop and mobile screens with a collapsible navigation menu.

---

## Technologies Used

### Frontend
- **Language:** JavaScript (ES Modules, JSX), HTML5, CSS3
- **UI Framework:** React (`19.0.0`), React DOM (`19.0.0`)
- **Build Tool & Dev Server:** Vite (`6.2.0` / `vite-plugin-react`)
- **Routing:** React Router DOM (`7.2.0`)
- **Styling:** Tailwind CSS (`4.0.9` with `@tailwindcss/vite`), Google Fonts (`Inter`)
- **Icons:** Lucide React (`0.475.0`)
- **Charts:** Chart.js (`4.4.7`) + `react-chartjs-2` (`5.3.0`)
- **QR Codes:** `qrcode.react` (`4.2.0`)
- **Browser APIs:** `localStorage`, `BroadcastChannel`, Web Audio API (gentle call beep), Fullscreen API, `window.print()`

### Backend & Data Storage
- **Firebase SDK (`11.4.0`):**
  - **Firebase Realtime Database** (for multi-device real-time cloud sync when configured)
  - **Firebase Authentication** (Anonymous customer sessions + Email/Password staff sign-in)
- **Database Security Rules:** `database.rules.json`
- **Local Fallback (Demo Mode):** `localStorage` + `BroadcastChannel` (same-device, cross-tab live sync)
- *Note: There is no separate Node.js/Express/SQL server in this project — it is a client-side React SPA backed by Firebase Realtime Database (or local Demo Mode).*

### Deployment
- **Hosting:** Netlify (`public/_redirects` included for SPA routing)

---

## Project Folder Structure

```text
queueless/
├── public/
│   └── _redirects                # Netlify SPA routing rule (/* /index.html 200)
├── src/
│   ├── components/
│   │   ├── BrandLogo.jsx         # QueueLess logo mark
│   │   ├── ServiceIcon.jsx       # Icon mapper for hospital/bank services
│   │   ├── SiteHeader.jsx        # Top navigation bar, live date/time, mode badge
│   │   └── StaffAuthGate.jsx     # Staff email/password login (Firebase Live Mode)
│   ├── data/
│   │   └── divisions.js          # Hospital & Bank config, services, counters, demo data
│   ├── pages/
│   │   ├── AdminPage.jsx         # Admin dashboard (Hospital & Bank tabs)
│   │   ├── CounterPage.jsx       # Staff counter desk (Call Next, Recall, Skip, Complete)
│   │   ├── CountersHubPage.jsx   # Hub to select Hospital/Bank Counter 01–03
│   │   ├── DisplayHubPage.jsx    # Hub to select Hospital/Bank Display Board
│   │   ├── DisplayPage.jsx       # Full-screen public "Now Serving" display board
│   │   ├── DivisionKioskPage.jsx # Token generator kiosk + printable QR ticket modal
│   │   ├── HomePage.jsx          # Main homepage (Hospital & Bank cards + How It Works)
│   │   └── TrackPage.jsx         # Mobile-friendly live token tracker
│   ├── services/
│   │   ├── firebase.js           # Firebase App, Realtime Database & Auth initialization
│   │   └── queueStore.js         # Shared state store (Firebase Live + local Demo Mode)
│   ├── utils/
│   │   └── queueUtils.js         # Token formatting, wait-time math, date/time, chime audio
│   ├── App.jsx                   # Route definitions
│   ├── index.css                 # Tailwind CSS import, theme tokens, print styles
│   └── main.jsx                  # React entry point
├── .env.example                  # Template listing required Firebase env variables
├── .gitignore                    # Excludes node_modules, dist, .env.local, logs, etc.
├── database.rules.json           # Firebase Realtime Database security rules
├── index.html                    # HTML entry point
├── package.json                  # Project dependencies and npm scripts
├── package-lock.json             # Locked dependency versions
├── vite.config.js                # Vite + React + Tailwind configuration
└── README.md                     # Project documentation
```

---

## Installation & Setup Instructions

### Prerequisites
- [Node.js](https://nodejs.org/) (v18 or higher recommended)
- npm (included with Node.js)

### 1. Clone the repository
```bash
git clone https://github.com/<your-username>/queueless-smart-queue-management.git
cd queueless-smart-queue-management
```

### 2. Install dependencies
```bash
npm install
```

### 3. Run locally (Demo Mode)
No extra setup is required to run locally in **Demo Mode**:
```bash
npm run dev
```
Open **`http://localhost:5173`** in your browser. Open multiple tabs on the same browser to test live cross-tab sync between `/hospital`, `/bank`, `/counter/hospital/1`, `/display/hospital`, `/track`, and `/admin`.

### 4. Optional: Connect Firebase Realtime Database (Multi-Device Live Mode)
1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and enable **Realtime Database**.
2. Copy `.env.example` to `.env.local` and fill in your Firebase Web App config values:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
   VITE_FIREBASE_DATABASE_URL=https://your-project-default-rtdb.firebaseio.com
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```
   > **Security note:** `.env.local` is ignored by `.gitignore` — never commit real credentials or private keys to GitHub.
3. In Firebase **Authentication → Sign-in method**, enable **Anonymous** (for online customer token creation) and **Email/Password** (for staff access to `/admin` and `/counter/*`).
4. In **Authentication → Users**, create a staff account, copy its **UID**, and add it in **Realtime Database → Data**:
   ```json
   "admins": {
     "<YOUR_STAFF_UID>": true
   }
   ```
5. In **Realtime Database → Rules**, paste the contents of `database.rules.json` and click **Publish**.
6. Restart `npm run dev`. The header badge switches from **`Demo Mode`** to **`Firebase Live`** once connected and verified.

### 5. Build for production
```bash
npm run build
npm run preview
```

---

## Screenshots

Add screenshots of your running pages to a `screenshots/` folder and update the paths below:

- **Homepage (`/`):** `<!-- ![Homepage](screenshots/home.png) -->`
- **Hospital / Bank Token Kiosk (`/hospital`, `/bank`):** `<!-- ![Kiosk](screenshots/kiosk.png) -->`
- **Token Ticket & QR Code:** `<!-- ![Ticket](screenshots/ticket.png) -->`
- **Live Token Tracker (`/track/:tokenId`):** `<!-- ![Track](screenshots/track.png) -->`
- **Counter Desk (`/counter/hospital/1`):** `<!-- ![Counter](screenshots/counter.png) -->`
- **Public Display Board (`/display/hospital`):** `<!-- ![Display](screenshots/display.png) -->`
- **Admin Dashboard (`/admin`):** `<!-- ![Admin](screenshots/admin.png) -->`

---

## Future Scope

- Move token sequence generation (`issueToken`) to a **Firebase Cloud Function** so clients never write to `meta/lastSeq` directly.
- Add **SMS / WhatsApp / Push Notifications** when a visitor's turn is approaching.
- Add **multi-language support** (regional languages) for elderly and rural visitors.
- Add **appointment scheduling** with time slots alongside walk-in queues.
- Add **downloadable daily PDF/CSV reports** from archived `history/` records.
- Add **voice announcement** (Text-to-Speech) alongside the chime on public display boards.

---

## Author

- **Name:** `[Your Full Name]`
- **GitHub:** `[https://github.com/your-username]`
- **Email / LinkedIn:** `[Your Email or LinkedIn Profile]`
- **Live Demo:** [https://unique-pudding-1932a6.netlify.app/](https://unique-pudding-1932a6.netlify.app/)
