# HealthBook

## Current State
- Backend has Hospital and Booking types; hospitals are seeded via initApp() with 20 private hospitals
- No hospital type field (private/government) on the Hospital record
- Hospital admin login is a single shared password (no self-registration per hospital)
- Frontend has: Home, Hospitals, Districts, DistrictHospitals, HospitalDetail, Bookings, PatientDashboard, HospitalDashboard pages
- HospitalDashboard uses a hardcoded admin/healthbook@123 login

## Requested Changes (Diff)

### Add
- `hospitalType` field on Hospital: "private" or "government"
- `HospitalAdmin` type: { id, username, passwordHash, hospitalId, hospitalName, email }
- `registerHospitalAdmin(username, password, hospitalName, city, state, district, address, phone, opFee, hospitalType)` -- creates hospital + admin account
- `hospitalAdminLogin(username, password)` -- returns a session token or success flag
- `getHospitalAdminDashboard(token)` -- returns bookings only for that admin's hospital
- `updateHospitalByAdmin(token, name, address, phone, opFee)` -- hospital admin edits their own hospital
- More seed hospitals: include both private and government hospitals across all Indian states/districts (expand to 60+ hospitals)
- Filter by hospitalType on listHospitals

### Modify
- `Hospital` type: add `hospitalType: Text` field ("private" | "government")
- `listHospitals`: add optional `hospitalType` filter parameter
- `initApp`: seed hospitals with both private and government hospitals, assign hospitalType
- Hospital Dashboard page: replace hardcoded login with self-registration + login flow
- HospitalDetail page: show appointment booking form directly (name, mobile, address, date, time, OP fee) with confirmation screen displaying all details

### Remove
- Hardcoded admin/healthbook@123 hospital dashboard login

## Implementation Plan
1. Update Hospital type to include hospitalType field
2. Add HospitalAdmin type and storage map
3. Add registerHospitalAdmin function
4. Add hospitalAdminLogin function (simple credential check, return token as Text)
5. Add getHospitalAdminDashboard function (filter bookings by hospitalId of that admin)
6. Add updateHospitalByAdmin function
7. Update listHospitals to accept hospitalType filter
8. Expand initApp seed data to 60+ hospitals including both private and government across all Indian states
9. Frontend: HospitalDashboard -- show Register/Login toggle form; on login show only that hospital's bookings with patient detail modal
10. Frontend: HospitalDetail / booking flow -- appointment form inline with name, phone, address, date, time; confirmation screen shows patient name, date, time, hospital name, OP fee paid
11. Frontend: HospitalsPage -- add "Private" / "Government" / "All" filter tabs
12. Frontend: DistrictHospitals -- show hospitalType badge on each card
