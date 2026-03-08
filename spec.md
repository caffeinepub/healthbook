# HealthBook

## Current State

The app is a full-stack hospital appointment booking platform with:

**Backend (Motoko):**
- Hospital data model with id, name, city, state, district, address, phone, rating, specialties, opFee, hospitalType
- Booking data model with patient name, phone, address, reason, date, timeSlot, opFee, status
- HospitalAdmin self-registration (username/password per hospital)
- Hospital admin login, get hospital bookings, update hospital by admin
- Patient OTP registration (requestOTP, verifyOTP, registerPatient)
- createBooking, getMyBookings, cancelBooking
- initApp with ~30 seed hospitals

**Frontend:**
- HomePage with hero search, near-me, featured hospitals, quick access cards
- HospitalsPage with state/district/type filters, near-me, search, full hospital grid (100 per page)
- HospitalDetailPage with hospital info + inline OPBookingForm
- OPBookingForm: patient name, mobile, address, date, time slot grid, reason, OP fee summary, confirm
- RegisterModal: OTP flow (name + mobile/email → OTP → verify → registered)
- PatientDashboardPage: view/cancel bookings (requires Internet Identity login)
- HospitalDashboardPage: login/register tabs for hospital admins; admin can view bookings, see appointment detail, edit hospital info
- DistrictsPage and DistrictHospitalsPage: browse hospitals by district
- sampleData.ts: large list of 250+ hospitals across India used as frontend fallback

## Requested Changes (Diff)

### Add
- Nothing net-new required; user wants the existing features to all work correctly and be fully linked.
- On first app open, if user is not registered, show the OTP registration modal automatically.
- The booking form (OPBookingForm) should include: patient name, mobile number, patient address, appointment date, time slot grid, OP fee display.
- After booking confirmation, save the appointment and display a confirmation screen showing: hospital name, patient name, mobile, address, date, time slot, OP fee paid.
- Show ALL hospitals across India (both government and private) in the hospitals list — use the large sampleData.ts fallback list when backend returns no data.
- Hospital dashboard: after login, show all booked appointments for that hospital with full patient appointment form on row click.

### Modify
- OPBookingForm: ensure the booking form is displayed directly when user clicks "Book Appointment" on a hospital card (navigates to HospitalDetailPage which shows the form inline). This already works; confirm the flow is clean.
- HospitalCard "Book Appointment" button: if user is authenticated or registered (OTP), navigate directly to hospital detail page with the booking form. If not registered, open registration modal.
- Navbar: ensure links to Home, Hospitals, Districts, My Bookings, Hospital Dashboard are all present and working.
- HospitalsPage: show all hospitals (no limit), both government and private, across all Indian states.
- Patient Dashboard: show all confirmed/cancelled appointments with full details (hospital name, date, time, OP fee, patient name, mobile, address).
- Auto-open RegisterModal on first visit if user is not logged in and not OTP-registered.

### Remove
- Nothing to remove.

## Implementation Plan

1. **Auto-open registration modal on first visit**: Update context or App.tsx to detect on mount if user is not authenticated and not registered (no patient in context), and auto-open the RegisterModal. Use a sessionStorage flag so it only shows once per session.

2. **Ensure hospitals page shows all hospitals**: Confirm sampleData.ts fallback is used when backend returns no/partial data. PAGE_SIZE is already 100 and fallback is applied. Keep as-is.

3. **OPBookingForm complete fields**: Verify the form includes name, mobile, address, date, time slot grid, OP fee display. This is already complete; no changes needed.

4. **Confirmation screen**: Already exists in OPBookingForm — shows hospital name, patient name, mobile, address, date, time, booking ID, OP fee. Ensure it's preserved.

5. **Navbar links**: Ensure all main nav links are present (Home, Hospitals, Districts, My Bookings, Hospital Dashboard).

6. **Hospital Dashboard**: Confirm login flow, booking table, appointment detail dialog, and edit hospital functionality all work correctly.

7. **Backend**: No changes needed — existing backend is functionally complete. The backend already supports all required operations.
