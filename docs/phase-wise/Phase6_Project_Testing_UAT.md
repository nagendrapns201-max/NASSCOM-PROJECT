# Phase 6 — User Acceptance Testing (UAT) (DarshanEase)

- **Institution:** Annamacharya University
- **Team Leader:** S. Lokeswar Reddy
- **Team Members:** P. Nagendra, D. Rahul, P. Saheed

| Test ID | Module | Test Scenario | Expected Result | Status |
| :--- | :--- | :--- | :--- | :---: |
| UAT-01 | Auth | Register & login as Devotee, Organizer, Admin | JWT issued; role-specific dashboard loaded | Pass |
| UAT-02 | Temple Directory | Browse 9 temples, search by name/city | Paginated results & MongoDB backdrop images load (HTTP 200) | Pass |
| UAT-03 | Darshan Booking | Select Normal/VIP Darshan, set quantity, submit | Server calculates total, checks capacity, returns `DE-*` code & QR | Pass |
| UAT-04 | Booking History | View QR modal, download PDF pass, cancel booking | QR renders, PDF downloads, status updates to `Cancelled` | Pass |
| UAT-05 | Organizer | Create/edit temple, upload image, check in devotee | Temple & backdrop saved in MongoDB; booking marked `Checked-In` | Pass |
| UAT-06 | Admin | View aggregation stats & update user/organizer status | Revenue/category stats accurate; user status persisted | Pass |
