# QuickShow 🎬🍿

A modern, full-stack Cinema & Movie Ticket Booking Web Application built with **React 19**, **Vite**, **Tailwind CSS v4**, **Node.js/Express**, **MongoDB**, **Clerk Authentication**, and **Stripe Payments**.

---

## 🚀 Quick Start (Run on your laptop)

### 1. Start Both Frontend & Backend Together
From the project root (`QuickShow`), run:
```bash
npm run dev
```

This single command boots:
- **Express Backend**: [http://localhost:3000](http://localhost:3000)
- **Vite React Frontend**: [http://localhost:5173](http://localhost:5173)

### 2. Or Run Services Individually
```bash
# Start backend server only (with nodemon)
npm run server

# Start frontend client only
npm run client
```

---

## 🌟 Features Implemented

### 🎥 Customer Portal (Clean Blue/Indigo & Light Theme)
1. **Interactive Home Page**: Hero banner, Now Showing carousel, and embedded Video Trailers section.
2. **Explore Movies (`/movies`)**: Live search, genre filter pills, and responsive movie cards.
3. **Movie Details (`/movies/:id`)**: Poster & backdrop, synopsis, cast gallery, trailer link, favourite toggle, date selector, and **date-filtered Nearby Theatres** section with per-theatre showtimes and **Select Seats** button.
4. **Interactive Seat Selection (`/movies/:id/:date`)**:
   - Custom **98-seat amphitheatre layout** (Rows A–N, 7 circular seats each: A–B centered, C–D/E–F, G–H/I–J, and K–L/M–N tiers).
   - Available, Selected, and Occupied seat statuses (max 5 seats per booking).
   - Live price calculation and showtime/theatre selector.
5. **Secure Stripe Checkout**: Direct Stripe Checkout integration with webhook fulfillment and verification.
6. **My Bookings (`/my-bookings`)**: Ticket pass cards with movie, theatre, screen, date/time, seat IDs, payment badges, and retry payment button.
7. **Favourites (`/favourite`)**: Saved favourite movies synced to your Clerk user account.

---

## 🛡️ Admin Portal (`/admin`)

- **Authorization**: Protected by Clerk `privateMetadata.role === "admin"` (`chandra26p@gmail.com`).
- **Admin Dashboard**: Live KPIs (Total Bookings, Total Revenue, Active Shows, Total Users) and Active Shows gallery.
- **Add Shows (`/admin/add-shows`)**: Create shows with Movie, Theatre, Date, Time, Screen, and Ticket Price, with conflict prevention.
- **Add Theatres (`/admin/add-theatres`)**: Create, edit, activate/deactivate, and delete cinema venues.
- **List Shows (`/admin/list-shows`)** & **List Bookings (`/admin/list-bookings`)**: Manage schedules and audit bookings.

---

## 🛠️ Configuration

- **Environment Variables**: Configured in `client/.env` and `server/.env` (excluded from Git via `.gitignore`; templates provided in `.env.example`).
- **MongoDB**: Connects to `MONGODB_URI` (Atlas) with automatic fallback to local MongoDB (`mongodb://127.0.0.1:27017/CineVault`).
- **Auto-Seeding**: Automatically syncs Clerk users, seeds default theatres, assigns theatres to existing shows, and creates upcoming shows (using TMDB, or falling back to existing MongoDB movies if TMDB is unreachable).
- **Clerk Authentication**: Frontend and backend matched to the same development instance (`alive-bluejay-48`).
- **Stripe**: Configured with test environment keys and raw-body webhook handler at `/api/stripe`.
