# Phase 3 — Project Design Phase (DarshanEase)

- **Institution:** Annamacharya University
- **Team Leader:** S. Lokeswar Reddy
- **Team Members:** P. Nagendra, D. Rahul, P. Saheed

## 1. Problem–Solution Fit
| Problem | DarshanEase Solution |
| :--- | :--- |
| Scattered temple & darshan info | Centralized searchable `Temples.jsx` directory backed by `GET /api/temples` |
| Manual queue & ticket pricing confusion | Configurable `DarshanService` categories (`Normal Darshan`, `VIP Darshan`, `Special Pooja`, `Abhishekam`) |
| Paper-based booking records | Digital `Booking` records with unique `bookingCode`, QR payload, and downloadable PDF pass |
| Lack of organizer & admin visibility | Role-protected `OrganizerTemples`, `OrganizerBookings`, and `AdminUsers` dashboards |

## 2. Solution Architecture (MERN)
- **Presentation Layer (`client/`):** React SPA with `AuthContext`, `ProtectedRoute`, `DashboardLayout`, and reusable UI components (`Card`, `Modal`, `Table`, `Badge`, `Pagination`, `SearchBar`).
- **Application Layer (`server/`):** Express REST API with modular `routes/`, `controllers/`, and `middleware/` (`protect`, `authorize`, `upload`, `errorHandler`).
- **Data Layer (`MongoDB`):** 4 collections (`users`, `temples`, `darshanservices`, `bookings`) with compound indexes, text search index, and MongoDB Aggregation pipelines (`$facet`, `$lookup`, `$group`).
