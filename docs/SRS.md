# DarshanEase — Software Requirement Specification (SRS)

## 1. Problem Statement
Devotees face fragmented temple information, unclear darshan categories, and manual booking processes. Temple organizers lack centralized tools for configuring darshan slots, pricing, and tracking reservations.

## 2. User Roles
- **Devotee**: Registration/login, temple directory exploration, Normal/VIP darshan booking, booking history, QR code pass & PDF confirmation download, booking cancellation.
- **Temple Organizer**: Registration/login, temple profile CRUD with image upload, darshan service configuration & pricing, devotee booking monitoring & check-in.
- **Administrator**: Platform analytics dashboard, managing registered devotees and temple organizers, overseeing all temples and bookings.

## 3. Functional & Non-Functional Requirements
- JWT-based stateless authentication (`Bearer <token>`) with `bcryptjs` password hashing.
- Role-Based Access Control (`authorize(...roles)`) enforcing separation between Devotee, Organizer, and Admin APIs.
- Server-side price calculation and daily slot capacity verification via MongoDB Aggregation.
- Responsive Tailwind CSS UI across desktop, tablet, and mobile viewports.
