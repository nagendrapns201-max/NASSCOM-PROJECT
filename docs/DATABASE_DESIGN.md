# DarshanEase — MongoDB Database Design & Indexing

## Collections
1. **users (`User.js`)**: `name`, `email` (unique), `password` (hashed), `role` (`devotee` | `organizer` | `admin`), `phone`, `address`, `organizationName`, `isActive`. Index: `{ role: 1, isActive: 1 }`.
2. **temples (`Temple.js`)**: `name`, `deity`, `location`, `city`, `state`, `description`, `timings`, `contactPhone`, `contactEmail`, `image`, `organizer` (ref `User`), `isActive`. Indexes: `{ organizer: 1 }`, `{ city: 1, state: 1 }`, text index across searchable fields.
3. **darshanservices (`DarshanService.js`)**: `temple` (ref `Temple`), `category` (`Normal Darshan` | `VIP Darshan` | `Special Pooja` | `Abhishekam`), `title`, `description`, `price`, `slotTiming`, `capacityPerDay`, `isActive`. Indexes: `{ temple: 1, isActive: 1 }`, `{ temple: 1, category: 1 }`.
4. **bookings (`Booking.js`)**: `bookingCode` (unique), `devotee` (ref `User`), `temple` (ref `Temple`), `darshanService` (ref `DarshanService`), snapshot fields (`darshanCategory`, `darshanTitle`, `pricePerTicket`), `devoteeName`, `devoteePhone`, `devoteeEmail`, `visitDate`, `slotTiming`, `ticketQuantity`, `totalAmount`, `status` (`Confirmed` | `Checked-In` | `Cancelled`), `qrData`, `notes`. Indexes: `{ devotee: 1, createdAt: -1 }`, `{ temple: 1, visitDate: 1, status: 1 }`, `{ darshanService: 1, visitDate: 1, status: 1 }`, `{ bookingCode: 1 }`.

## MongoDB Aggregation Framework Usage
- **Temple Directory (`GET /api/temples`)**: `$match` + `$facet` pagination + `$lookup` on `darshanservices` to compute `darshanCount` and `startingPrice`.
- **Daily Capacity Check (`POST /api/bookings`)**: `$match` + `$group` summing `ticketQuantity` for non-cancelled bookings on the selected date.
- **Organizer & Admin Analytics (`GET /api/bookings/organizer`, `GET /api/admin/stats`)**: `$facet`, `$group`, `$cond`, and `$lookup` pipelines for revenue, tickets sold, category breakdown, and top temples.
