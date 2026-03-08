import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Hospital,
  Loader2,
  MapPin,
  Phone,
  User,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { HealthPackage } from "../backend.d";
import { StarRating } from "../components/StarRating";
import {
  type HospitalWithDistrict,
  SAMPLE_HOSPITALS,
  SAMPLE_PACKAGES,
} from "../data/sampleData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateBooking,
  useGetAvailableTimeSlots,
} from "../hooks/useQueries";

interface ConfirmedBooking {
  hospitalName: string;
  packageName: string;
  date: string;
  timeSlot: string;
  patientName: string;
  packagePrice: number;
}

// ─── Booking form (inline in modal) ─────────────────────────────────────────

interface BookingFormProps {
  hospital: HospitalWithDistrict;
  selectedPackage: HealthPackage;
  onSuccess: (confirmed: ConfirmedBooking) => void;
  onCancel: () => void;
}

function BookingForm({
  hospital,
  selectedPackage,
  onSuccess,
  onCancel,
}: BookingFormProps) {
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");

  const { data: timeSlots, isLoading: timeSlotsLoading } =
    useGetAvailableTimeSlots(hospital.id, date);

  const createBooking = useCreateBooking();

  const handleConfirm = async () => {
    if (!patientName.trim()) {
      toast.error("Please enter patient name");
      return;
    }
    if (!patientPhone.trim() || !/^[6-9]\d{9}$/.test(patientPhone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number");
      return;
    }
    if (!timeSlot) {
      toast.error("Please select a time slot");
      return;
    }

    try {
      await createBooking.mutateAsync({
        hospitalId: hospital.id,
        packageId: selectedPackage.id,
        date,
        timeSlot,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
      });
      onSuccess({
        hospitalName: hospital.name,
        packageName: selectedPackage.name,
        date,
        timeSlot,
        patientName: patientName.trim(),
        packagePrice: Number(selectedPackage.price),
      });
    } catch {
      toast.error("Failed to book appointment. Please try again.");
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="py-6 text-center space-y-4">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center mx-auto">
          <User className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-foreground">
            Login Required
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            Please log in to book an appointment
          </p>
        </div>
        <Button
          onClick={login}
          className="gradient-accent text-white border-0 hover:opacity-90"
        >
          Login to Continue
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Package summary */}
      <div className="p-3 rounded-lg bg-secondary/50 border border-border">
        <p className="text-xs text-muted-foreground">Selected Package</p>
        <p className="font-medium text-sm text-foreground mt-0.5">
          {selectedPackage.name}
        </p>
        <p className="text-primary font-bold text-base font-display mt-0.5">
          ₹{Number(selectedPackage.price).toLocaleString("en-IN")}
        </p>
      </div>

      {/* Date */}
      <div className="space-y-1.5">
        <Label className="text-xs font-medium flex items-center gap-1.5">
          <Calendar className="h-3.5 w-3.5" />
          Select Date
        </Label>
        <Input
          type="date"
          min={today}
          value={date}
          onChange={(e) => {
            setDate(e.target.value);
            setTimeSlot("");
          }}
          className="text-sm"
        />
      </div>

      {/* Time Slot */}
      <div className="space-y-1.5">
        <Label className="text-xs font-medium flex items-center gap-1.5">
          <Clock className="h-3.5 w-3.5" />
          Select Time Slot
        </Label>
        {timeSlotsLoading ? (
          <Skeleton className="h-10 w-full" />
        ) : (
          <Select value={timeSlot} onValueChange={setTimeSlot} disabled={!date}>
            <SelectTrigger>
              <SelectValue placeholder="Choose a time slot" />
            </SelectTrigger>
            <SelectContent>
              {(timeSlots ?? []).length === 0 ? (
                <SelectItem value="_none" disabled>
                  No slots available
                </SelectItem>
              ) : (
                (timeSlots ?? []).map((slot) => (
                  <SelectItem key={slot} value={slot}>
                    {slot}
                  </SelectItem>
                ))
              )}
            </SelectContent>
          </Select>
        )}
      </div>

      {/* Patient Name */}
      <div className="space-y-1.5">
        <Label className="text-xs font-medium flex items-center gap-1.5">
          <User className="h-3.5 w-3.5" />
          Patient Name
        </Label>
        <Input
          placeholder="Full name of patient"
          value={patientName}
          onChange={(e) => setPatientName(e.target.value)}
          className="text-sm"
        />
      </div>

      {/* Patient Phone */}
      <div className="space-y-1.5">
        <Label className="text-xs font-medium flex items-center gap-1.5">
          <Phone className="h-3.5 w-3.5" />
          Mobile Number
        </Label>
        <div className="flex gap-2">
          <div className="flex items-center px-3 rounded-md border border-input bg-muted text-sm text-muted-foreground">
            +91
          </div>
          <Input
            placeholder="10-digit mobile number"
            value={patientPhone}
            onChange={(e) =>
              setPatientPhone(e.target.value.replace(/\D/g, "").slice(0, 10))
            }
            className="text-sm flex-1"
          />
        </div>
      </div>

      <div className="flex gap-2 pt-1">
        <Button variant="outline" onClick={onCancel} className="flex-1 text-sm">
          Cancel
        </Button>
        <Button
          onClick={() => void handleConfirm()}
          disabled={
            createBooking.isPending ||
            !timeSlot ||
            !patientName.trim() ||
            !patientPhone.trim()
          }
          className="flex-1 gradient-card-teal text-white border-0 hover:opacity-90 text-sm"
        >
          {createBooking.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Booking...
            </>
          ) : (
            "Confirm Booking"
          )}
        </Button>
      </div>
    </div>
  );
}

// ─── Package selection modal ─────────────────────────────────────────────────

interface PackageSelectModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hospital: HospitalWithDistrict;
  onConfirmed: (booking: ConfirmedBooking) => void;
}

function PackageSelectModal({
  open,
  onOpenChange,
  hospital,
  onConfirmed,
}: PackageSelectModalProps) {
  const availablePackages = SAMPLE_PACKAGES.filter((pkg) =>
    hospital.packages.includes(pkg.id),
  );

  const [selectedPkg, setSelectedPkg] = useState<HealthPackage | null>(null);
  const [showForm, setShowForm] = useState(false);

  const handleClose = () => {
    onOpenChange(false);
    setSelectedPkg(null);
    setShowForm(false);
  };

  const handleSuccess = (confirmed: ConfirmedBooking) => {
    handleClose();
    onConfirmed(confirmed);
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent
        className="sm:max-w-md max-h-[90vh] overflow-y-auto"
        data-ocid="district_hospitals.package_select_modal"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            {showForm ? "Confirm Appointment" : "Select Health Package"}
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {hospital.name} · {hospital.city}, {hospital.state}
          </DialogDescription>
        </DialogHeader>

        <AnimatePresence mode="wait">
          {!showForm ? (
            <motion.div
              key="packages"
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className="space-y-3 py-2"
            >
              {availablePackages.map((pkg) => (
                <button
                  key={pkg.id.toString()}
                  type="button"
                  onClick={() => setSelectedPkg(pkg)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-all duration-150 ${
                    selectedPkg?.id === pkg.id
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/40 hover:bg-secondary/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-foreground leading-tight">
                        {pkg.name}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {pkg.description}
                      </p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {pkg.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {Number(pkg.durationMinutes)} min
                        </span>
                      </div>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="font-display font-bold text-primary text-base">
                        ₹{Number(pkg.price).toLocaleString("en-IN")}
                      </p>
                    </div>
                  </div>
                </button>
              ))}

              <Button
                onClick={() => {
                  if (!selectedPkg) {
                    toast.error("Please select a package first");
                    return;
                  }
                  setShowForm(true);
                }}
                disabled={!selectedPkg}
                className="w-full gradient-card-teal text-white border-0 hover:opacity-90 mt-1 font-medium"
              >
                Continue to Booking
              </Button>
            </motion.div>
          ) : (
            <motion.div
              key="form"
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 12 }}
              transition={{ duration: 0.2 }}
              className="py-2"
            >
              {selectedPkg && (
                <BookingForm
                  hospital={hospital}
                  selectedPackage={selectedPkg}
                  onSuccess={handleSuccess}
                  onCancel={() => setShowForm(false)}
                />
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </DialogContent>
    </Dialog>
  );
}

// ─── Appointment Confirmation Card ──────────────────────────────────────────

function formatDate(dateStr: string): string {
  try {
    const d = new Date(`${dateStr}T00:00:00`);
    return d.toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  } catch {
    return dateStr;
  }
}

interface AppointmentConfirmationCardProps {
  booking: ConfirmedBooking;
  onBookAnother: () => void;
  onViewBookings: () => void;
}

function AppointmentConfirmationCard({
  booking,
  onBookAnother,
  onViewBookings,
}: AppointmentConfirmationCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 24 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-foreground/30 backdrop-blur-sm"
      data-ocid="district_hospitals.confirmation_card"
    >
      <motion.div
        initial={{ opacity: 0, y: 32 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative bg-card border border-border rounded-2xl shadow-2xl max-w-sm w-full overflow-hidden"
      >
        {/* Teal accent strip */}
        <div className="h-1.5 gradient-card-teal" />

        <div className="p-7 text-center space-y-6">
          {/* Icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.5,
              delay: 0.25,
              type: "spring",
              stiffness: 260,
              damping: 20,
            }}
            className="flex justify-center"
          >
            <div className="w-20 h-20 rounded-full gradient-card-teal flex items-center justify-center shadow-lg">
              <CheckCircle2 className="h-10 w-10 text-white" strokeWidth={2} />
            </div>
          </motion.div>

          {/* Heading */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.3 }}
          >
            <h2 className="font-display font-bold text-2xl text-foreground leading-tight">
              Appointment Confirmed!
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Your health checkup is booked.
            </p>
          </motion.div>

          {/* Details card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.3 }}
            className="bg-secondary/50 border border-border rounded-xl p-4 text-left space-y-3"
          >
            {/* Time — most prominent */}
            <div className="text-center pb-2 border-b border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                Appointment Time
              </p>
              <p className="font-display font-bold text-3xl text-primary leading-none">
                {booking.timeSlot}
              </p>
              <p className="text-sm text-foreground mt-1 font-medium">
                {formatDate(booking.date)}
              </p>
            </div>

            {/* Details */}
            <div className="space-y-2">
              <div className="flex items-start gap-2.5">
                <Hospital className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Hospital</p>
                  <p className="text-sm font-medium text-foreground leading-tight">
                    {booking.hospitalName}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Package</p>
                  <p className="text-sm font-medium text-foreground leading-tight">
                    {booking.packageName}
                  </p>
                  <p className="text-xs text-primary font-bold mt-0.5">
                    ₹{booking.packagePrice.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <User className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">Patient</p>
                  <p className="text-sm font-medium text-foreground">
                    {booking.patientName}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Reminder */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.3 }}
            className="text-xs text-muted-foreground px-2"
          >
            Please arrive{" "}
            <span className="font-semibold text-foreground">15 minutes</span>{" "}
            before your appointment time.
          </motion.p>

          {/* Actions */}
          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.3 }}
            className="flex gap-3"
          >
            <Button
              variant="outline"
              onClick={onBookAnother}
              data-ocid="district_hospitals.book_another_button"
              className="flex-1 text-sm border-border hover:border-primary hover:text-primary"
            >
              Book Another
            </Button>
            <Button
              onClick={onViewBookings}
              data-ocid="district_hospitals.view_bookings_button"
              className="flex-1 gradient-card-teal text-white border-0 hover:opacity-90 text-sm font-medium"
            >
              View Bookings
            </Button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

// ─── Hospital card for district page ────────────────────────────────────────

interface DistrictHospitalCardProps {
  hospital: HospitalWithDistrict;
  index: number;
  onBook: (hospital: HospitalWithDistrict) => void;
}

function DistrictHospitalCard({
  hospital,
  index,
  onBook,
}: DistrictHospitalCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay: index * 0.07 }}
      whileHover={{ y: -4 }}
      className="rounded-xl border border-border bg-card shadow-sm hover:shadow-lg transition-shadow duration-200 overflow-hidden flex flex-col"
      data-ocid={`district_hospitals.hospital_card.${index + 1}`}
    >
      {/* Teal strip */}
      <div className="h-1.5 gradient-card-teal" />

      <div className="p-5 flex flex-col flex-1 gap-4">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-display font-semibold text-base text-card-foreground leading-tight">
              {hospital.name}
            </h3>
            <div className="flex items-center gap-1 text-muted-foreground text-xs mt-1">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">
                {hospital.city}, {hospital.state}
              </span>
            </div>
          </div>
          <div className="shrink-0">
            <StarRating rating={hospital.rating} />
          </div>
        </div>

        {/* Phone */}
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Phone className="h-3 w-3 shrink-0" />
          <span>{hospital.phone}</span>
        </div>

        {/* Specialties */}
        <div className="flex flex-wrap gap-1.5">
          {hospital.specialties.slice(0, 3).map((specialty) => (
            <Badge
              key={specialty}
              variant="secondary"
              className="text-xs font-normal"
            >
              {specialty}
            </Badge>
          ))}
          {hospital.specialties.length > 3 && (
            <Badge
              variant="outline"
              className="text-xs font-normal text-muted-foreground"
            >
              +{hospital.specialties.length - 3} more
            </Badge>
          )}
        </div>

        <p className="text-xs text-muted-foreground">
          {hospital.packages.length} health package
          {hospital.packages.length !== 1 ? "s" : ""} available
        </p>

        {/* CTAs */}
        <div className="mt-auto pt-1 grid grid-cols-2 gap-2">
          <Link to="/hospitals/$id" params={{ id: hospital.id.toString() }}>
            <Button
              variant="outline"
              className="w-full text-sm border-border hover:border-primary hover:text-primary"
              size="sm"
            >
              View Packages
            </Button>
          </Link>
          <Button
            size="sm"
            onClick={() => onBook(hospital)}
            data-ocid={`district_hospitals.book_button.${index + 1}`}
            className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-medium text-sm"
          >
            Book Appointment
          </Button>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export function DistrictHospitalsPage() {
  const params = useParams({ strict: false }) as { district?: string };
  const district = params.district ?? "";
  const navigate = useNavigate();

  const [bookingHospital, setBookingHospital] =
    useState<HospitalWithDistrict | null>(null);
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);

  const hospitals = SAMPLE_HOSPITALS.filter(
    (h) =>
      h.city.toLowerCase() === district.toLowerCase() ||
      (h as HospitalWithDistrict).district?.toLowerCase() ===
        district.toLowerCase(),
  );

  const handleBookingConfirmed = (booking: ConfirmedBooking) => {
    setBookingHospital(null);
    setConfirmedBooking(booking);
  };

  const handleBookAnother = () => {
    setConfirmedBooking(null);
  };

  const handleViewBookings = () => {
    setConfirmedBooking(null);
    void navigate({ to: "/bookings" });
  };

  return (
    <main className="container mx-auto px-4 md:px-6 py-8">
      {/* Breadcrumb + back */}
      <motion.div
        initial={{ opacity: 0, x: -12 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="flex items-center gap-2 mb-6 text-sm text-muted-foreground"
      >
        <Link
          to="/districts"
          data-ocid="district_hospitals.back_button"
          className="flex items-center gap-1.5 hover:text-primary transition-colors font-medium"
        >
          <ArrowLeft className="h-4 w-4" />
          Districts
        </Link>
        <span className="text-border">/</span>
        <span className="text-foreground font-medium">{district}</span>
      </motion.div>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-9 h-9 rounded-xl gradient-card-teal flex items-center justify-center shrink-0">
            <MapPin className="h-4.5 w-4.5 text-white" />
          </div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground">
            {district} District
          </h1>
        </div>
        <p className="text-muted-foreground text-sm ml-0.5">
          {hospitals.length > 0 ? (
            <>
              <span className="text-primary font-semibold">
                {hospitals.length}
              </span>{" "}
              hospital{hospitals.length !== 1 ? "s" : ""} available in this
              district
            </>
          ) : (
            "No hospitals found in this district"
          )}
        </p>
      </motion.div>

      {/* Hospitals grid */}
      {hospitals.length === 0 ? (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="district_hospitals.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Hospital className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-2">
            No Hospitals in {district}
          </h3>
          <p className="text-muted-foreground text-sm max-w-sm mb-6">
            We don't have hospitals listed for this district yet. Try a nearby
            district or browse all hospitals.
          </p>
          <div className="flex gap-3">
            <Link to="/districts">
              <Button
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-white"
              >
                Browse All Districts
              </Button>
            </Link>
            <Link to="/hospitals">
              <Button className="gradient-card-teal text-white border-0 hover:opacity-90">
                All Hospitals
              </Button>
            </Link>
          </div>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {hospitals.map((hospital, i) => (
            <DistrictHospitalCard
              key={hospital.id.toString()}
              hospital={hospital}
              index={i}
              onBook={setBookingHospital}
            />
          ))}
        </div>
      )}

      {/* Package selection + booking modal */}
      {bookingHospital && (
        <PackageSelectModal
          open={!!bookingHospital}
          onOpenChange={(open) => {
            if (!open) setBookingHospital(null);
          }}
          hospital={bookingHospital}
          onConfirmed={handleBookingConfirmed}
        />
      )}

      {/* Appointment confirmation overlay */}
      <AnimatePresence>
        {confirmedBooking && (
          <AppointmentConfirmationCard
            booking={confirmedBooking}
            onBookAnother={handleBookAnother}
            onViewBookings={handleViewBookings}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
