# DarshanEase — Temple Darshan Booking & Management Platform (MERN)

DarshanEase is a centralized full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web platform that digitizes temple darshan discovery, ticket reservations, QR-coded PDF confirmations, temple organizer operations, and administrator oversight.

## Tech Stack (Strictly MERN)
- **Database**: MongoDB with Mongoose ODM & Aggregation Framework
- **Backend**: Node.js, Express.js, JWT Authentication, bcryptjs, Multer
- **Frontend**: React.js (Vite), React Router DOM v6, Axios, Tailwind CSS, Lucide Icons, `qrcode`, `jspdf`

## User Roles
1. **Devotee**: Browse centralized temple directory, inspect Normal/VIP Darshan categories, book tickets with live amount calculation, view booking history, view QR code pass, download PDF confirmation, cancel upcoming bookings.
2. **Temple Organizer**: Create and update temple profiles, upload temple images, configure darshan categories (Normal Darshan, VIP Darshan, Special Pooja, Abhishekam) and ticket prices, monitor bookings, and check in devotees.
3. **Administrator**: View platform-wide MongoDB aggregation analytics, manage registered devotees and temple organizers, and oversee all temples and bookings.

## Setup & Running Locally

### 1. Backend (`server/`)
```bash
cd server
npm install
# Ensure MongoDB is running locally on mongodb://localhost:27017/darshanease (or update .env)
npm run seed
npm run dev
```

### 2. Frontend (`client/`)
```bash
cd client
npm install
npm run dev
```

## Demo Credentials (after `npm run seed`)
| Role | Email | Password |
| :--- | :--- | :--- |
| Devotee | `devotee@darshanease.com` | `password123` |
| Temple Organizer | `organizer@darshanease.com` | `password123` |
| Administrator | `admin@darshanease.com` | `password123` |

## Project Documentation
- [Software Requirement Specification (SRS)](./docs/SRS.md)
- [Database Design & Indexing](./docs/DATABASE_DESIGN.md)
- [REST API Documentation](./docs/API_DOCUMENTATION.md)
- [Phase-Wise Progress Reports](./docs/PHASE_REPORTS.md)
