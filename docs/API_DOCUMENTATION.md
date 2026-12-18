# DarshanEase — REST API Documentation

Base URL: `http://localhost:5000/api`

## Authentication (`/api/auth`)
- `POST /register` — Register Devotee or Temple Organizer
- `POST /login` — Authenticate and receive JWT token
- `GET /me` — Get authenticated user profile (`Bearer` token)
- `PUT /profile` — Update user profile and optional password

## Temples (`/api/temples`)
- `GET /` — Public temple directory (`search`, `city`, `state`, `page`, `limit`)
- `GET /my` — Organizer's managed temples (`organizer`, `admin`)
- `GET /:id` — Temple details with active darshan services
- `POST /` — Create temple with Multer image upload (`organizer`, `admin`)
- `PUT /:id` — Update temple profile & optional image (`organizer`, `admin`)
- `DELETE /:id` — Delete temple & its darshan services (`organizer`, `admin`)

## Darshan Services (`/api/darshans`)
- `GET /temple/:templeId` — List darshan services for a temple
- `POST /` — Create darshan category & pricing (`organizer`, `admin`)
- `PUT /:id` — Update darshan service (`organizer`, `admin`)
- `DELETE /:id` — Delete darshan service (`organizer`, `admin`)

## Bookings (`/api/bookings`)
- `POST /` — Create booking with server-side pricing, capacity check & QR payload
- `GET /my` — Devotee booking history (`status`, `search`, `page`, `limit`)
- `GET /organizer` — Organizer booking monitor + aggregation stats
- `GET /:id` — Get single booking detail
- `PATCH /:id/status` — Cancel (`Confirmed` -> `Cancelled`) or Check-In (`Confirmed` -> `Checked-In`)

## Administrator (`/api/admin`)
- `GET /stats` — Platform-wide MongoDB aggregation analytics
- `GET /users` — List & filter devotees and organizers
- `PUT /users/:id` — Update user details, role, or active status
- `DELETE /users/:id` — Delete non-admin user
