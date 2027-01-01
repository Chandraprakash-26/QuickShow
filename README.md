# QuickShow 🎬🍿

A modern, full-stack Cinema & Movie Ticket Booking Web Application built with **React 19**, **Vite**, **Tailwind CSS v4**, **Node.js / Express**, **MongoDB**, **Clerk Authentication**, and **Stripe Payments**.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Vercel-4F46E5?style=for-the-badge&logo=vercel&logoColor=white)](https://quickshow-nine-xi.vercel.app)
[![Backend API](https://img.shields.io/badge/Backend%20API-Render-46E3B7?style=for-the-badge&logo=render&logoColor=0F172A)](https://quickshow-backend-wucf.onrender.com)
[![GitHub](https://img.shields.io/badge/Source%20Code-GitHub-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/Chandraprakash-26/QuickShow)

---

## 🌐 Live Links

| Service | URL | Host |
| :--- | :--- | :--- |
| **Frontend (Customer Portal)** | [https://quickshow-nine-xi.vercel.app](https://quickshow-nine-xi.vercel.app) | Vercel |
| **Admin Portal** | [https://quickshow-nine-xi.vercel.app/admin](https://quickshow-nine-xi.vercel.app/admin) | Vercel |
| **Backend REST API** | [https://quickshow-backend-wucf.onrender.com](https://quickshow-backend-wucf.onrender.com) | Render |
| **GitHub Repository** | [https://github.com/Chandraprakash-26/QuickShow](https://github.com/Chandraprakash-26/QuickShow) | GitHub |

> *Note: The backend runs on Render's free tier, so the first API request after inactivity may take ~30–50 seconds to wake up.*

---

## 🧰 Tech Stack

- **Frontend:** React 19, Vite, Tailwind CSS v4, React Router v7, Axios, Lucide Icons, React Player, React Hot Toast
- **Backend:** Node.js, Express 5, Mongoose, CORS, Inngest (background user sync & unpaid booking release)
- **Database:** MongoDB Atlas (with automatic local MongoDB fallback)
- **Authentication & Authorization:** Clerk (`privateMetadata.role === "admin"` for admin access)
- **Payments:** Stripe Checkout & raw-body Webhook fulfillment (`/api/stripe`)
- **Movie Data:** TMDB API (with MongoDB fallback seeding if TMDB is unreachable)
- **Deployment:** Vercel (Frontend + SPA rewrites via `client/vercel.json`) & Render (Backend)

---

## 🌟 Features

### 🎥 Customer Portal (Blue/Indigo & Light Theme)
1. **Interactive Home Page (`/`):** Hero banner with movie carousel & search, Now Showing grid, and embedded Official Trailers section.
2. **Explore Movies (`/movies`):** Live title search, genre filter pills, and responsive movie cards.
3. **Movie Details (`/movies/:id`):** Poster & backdrop, synopsis, top cast gallery, trailer link, favourite toggle, date picker, and **date-filtered Nearby Theatres** section with city filter pills and per-theatre **Select Seats** actions.
4. **Interactive Seat Selection (`/movies/:id/:date`):**
   - Custom **98-seat circular amphitheatre layout** (Rows `A–N`, 7 seats per row: `A–B` centered, `C–D`/`E–F`, `G–H`/`I–J`, and `K–L`/`M–N` tiers).
   - Available, Selected, and Occupied seat states (up to 5 seats per booking).
   - Live price calculation and showtime/theatre selector.
5. **Secure Stripe Checkout:** Server-validated booking creation with Stripe Checkout session redirection and webhook verification.
6. **My Bookings (`/my-bookings`):** Ticket pass cards showing movie, theatre, screen, date/time, seat IDs, payment status badges, and retry payment button.
7. **Favourites (`/favourite`):** Saved favourite movies synced to the authenticated Clerk user.

### 🛡️ Admin Portal (`/admin`)
- **Authorization:** Protected server-side via Clerk `privateMetadata.role === "admin"`.
- **Dashboard (`/admin`):** Live KPIs (Total Bookings, Total Revenue, Active Shows, Total Users) and Active Shows gallery.
- **Add Shows (`/admin/add-shows`):** Schedule shows with Movie, Theatre, Date, Time, Screen, and Ticket Price, with conflict prevention.
- **Add Theatres (`/admin/add-theatres`):** Create, edit, activate/deactivate, and delete cinema venues.
- **List Shows (`/admin/list-shows`) & List Bookings (`/admin/list-bookings`):** Manage schedules and audit reservations & payment statuses.

---

## 🚀 Quick Start (Run Locally)

### 1. Clone the repository
```bash
git clone https://github.com/Chandraprakash-26/QuickShow.git
cd QuickShow
```

### 2. Configure Environment Variables
Copy the example templates and fill in your own keys (`.env` files are ignored by Git):
- `client/.env.example` → `client/.env`
- `server/.env.example` → `server/.env`

### 3. Install Dependencies
```bash
npm --prefix server install
npm --prefix client install
```

### 4. Start Both Frontend & Backend Together
```bash
npm run dev
```
This boots:
- **Express Backend:** [http://localhost:3000](http://localhost:3000)
- **Vite React Frontend:** [http://localhost:5173](http://localhost:5173)

Or run them individually:
```bash
npm run server   # Backend only (nodemon)
npm run client   # Frontend only (Vite)
```

---

## 🛠️ Configuration Notes

- **MongoDB:** Connects to `MONGODB_URI` (Atlas) with automatic fallback to local MongoDB (`mongodb://127.0.0.1:27017/CineVault`).
- **Auto-Seeding:** Syncs Clerk users, seeds default theatres, assigns theatres to existing shows, and creates upcoming shows (via TMDB, or falling back to existing MongoDB movies if TMDB is unreachable).
- **Clerk Authentication:** Ensure `VITE_CLERK_PUBLISHABLE_KEY` (`client/.env`) and `CLERK_PUBLISHABLE_KEY` / `CLERK_SECRET_KEY` (`server/.env`) belong to the same Clerk instance.
- **Stripe Webhooks:** Raw-body webhook endpoint is mounted at `/api/stripe`.
- **Production Build:** `npm run build` builds the Vite frontend into `client/dist`.

---

## 📁 Project Structure

```text
QuickShow/
├── client/                  # React 19 + Vite + Tailwind CSS v4 frontend
│   ├── src/
│   │   ├── components/      # Navbar, HeroSection, TheatresSection, Footer, Admin UI
│   │   ├── context/         # AppContext (Clerk auth, shows, favourites, admin state)
│   │   ├── lib/             # Date, time, ISO time, and number format helpers
│   │   └── pages/           # Home, Movies, MovieDetails, SeatLayout, MyBookings, Admin pages
│   ├── .env.example
│   └── vercel.json          # SPA rewrite config for Vercel
├── server/                  # Node.js + Express 5 + MongoDB backend
│   ├── configs/             # db.js, seedData.js, userHelper.js
│   ├── Controllers/         # Show, Booking, Theatre, User, Admin, Stripe Webhook controllers
│   ├── inngest/             # Clerk user sync & unpaid booking release functions
│   ├── middleware/          # Clerk auth & admin role guard
│   ├── models/              # User, Movie, Show, Theatre, Booking Mongoose schemas
│   ├── routes/              # REST API routes
│   ├── .env.example
│   └── server.js
├── dev.js                   # Runs server & client together locally
└── package.json
```
