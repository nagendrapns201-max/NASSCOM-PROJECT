# Phase 2 — Requirement Analysis (DarshanEase)

- **Institution:** Annamacharya University
- **Team Leader:** S. Lokeswar Reddy
- **Team Members:** P. Nagendra, D. Rahul, P. Saheed

## 1. User Stories
- **Devotee:**
  - As a devotee, I can register and log in securely so I can manage my bookings.
  - As a devotee, I can search temples by name, deity, or city and view temple details.
  - As a devotee, I can choose Normal Darshan, VIP Darshan, or Special Pooja, enter ticket quantity, see the live total amount, and confirm my booking.
  - As a devotee, I can view my booking history, display my QR pass, download a PDF confirmation, or cancel a confirmed booking.
- **Temple Organizer:**
  - As an organizer, I can create and update temple profiles with uploaded backdrop images.
  - As an organizer, I can configure darshan categories, ticket prices, slot timings, and daily capacities.
  - As an organizer, I can monitor devotee bookings, view revenue KPIs, and check in devotees at the temple gate.
- **Administrator:**
  - As an administrator, I can view platform-wide analytics (users, temples, revenue by category, top temples).
  - As an administrator, I can search, filter, edit, activate/deactivate, or remove devotees and organizers.

## 2. Data Flow Summary
1. **Authentication Flow:** Client (`Login.jsx` / `Register.jsx`) -> `POST /api/auth/login` -> JWT signed & returned -> stored in `localStorage` -> attached via Axios interceptor (`Authorization: Bearer <token>`).
2. **Booking Flow:** Client (`TempleDetails.jsx`) -> `POST /api/bookings` -> MongoDB Aggregation checks daily capacity -> server calculates `totalAmount = price * ticketQuantity` -> generates unique `bookingCode` & `qrData` -> returns populated booking -> Client renders QR modal & PDF (`jspdf`).

## 3. Technology Stack
- **Frontend:** React.js 18, Vite 5, React Router DOM v6, Axios, Tailwind CSS, Lucide React, `qrcode`, `jspdf`
- **Backend:** Node.js, Express.js, Mongoose 9 (`^9.13.6`), `bcryptjs`, `jsonwebtoken`, `multer`, `dotenv`, `cors`
- **Database:** MongoDB (Local `127.0.0.1:27017/darshanease` / MongoDB Atlas)
