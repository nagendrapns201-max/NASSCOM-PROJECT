# Phase 5 — Project Development Phase (DarshanEase)

- **Institution:** Annamacharya University
- **Team Leader:** S. Lokeswar Reddy
- **Team Members:** P. Nagendra, D. Rahul, P. Saheed

## 1. Code Layout, Readability & Reusability
- **Backend (`server/`):** Clean separation into `config/db.js`, `models/`, `controllers/`, `routes/`, `middleware/`, and `utils/generateToken.js`.
- **Frontend (`client/src/`):** Shared Axios client (`services/api.js`), global `AuthContext.jsx`, QR/PDF helper (`utils/bookingUtils.js`), and reusable UI primitives (`Button`, `Card`, `Modal`, `Table`, `Select`, `Input`, `SearchBar`, `Pagination`).

## 2. Functional Features Included
1. Multi-role JWT Authentication & Profile Management (`devotee`, `organizer`, `admin`).
2. Centralized Temple Directory with search, city filter, and pagination.
3. Temple Backdrop Image Storage in MongoDB (`GET /api/temples/:id/backdrop`).
4. Darshan Service Management (Normal Darshan, VIP Darshan, Special Pooja, Abhishekam).
5. Online Booking with server-side fare calculation & daily capacity validation.
6. Booking History, QR Code E-Pass Modal, PDF Confirmation Download, and Cancellation.
7. Organizer Dashboard (Temple CRUD, Darshan Pricing, Booking Monitor & Check-In).
8. Administrator Dashboard (Platform Aggregation Stats & User/Organizer Management).
