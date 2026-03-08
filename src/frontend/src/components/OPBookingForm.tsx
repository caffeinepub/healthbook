import { Button } from "@/components/ui/button";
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
import { Textarea } from "@/components/ui/textarea";
import { Link } from "@tanstack/react-router";
import {
  Calendar,
  CheckCircle2,
  Clock,
  Home,
  Hospital,
  IndianRupee,
  Loader2,
  Phone,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import type { Hospital as HospitalType } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateBooking,
  useGetAvailableTimeSlots,
} from "../hooks/useQueries";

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

interface ConfirmedBooking {
  bookingId: bigint;
  hospitalName: string;
  date: string;
  timeSlot: string;
  patientName: string;
  patientAddress: string;
  opFee: number;
}

interface OPBookingFormProps {
  hospital: HospitalType;
}

export function OPBookingForm({ hospital }: OPBookingFormProps) {
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");
  const [patientAddress, setPatientAddress] = useState("");
  const [reasonForVisit, setReasonForVisit] = useState("");
  const [confirmedBooking, setConfirmedBooking] =
    useState<ConfirmedBooking | null>(null);

  const { data: timeSlots, isLoading: timeSlotsLoading } =
    useGetAvailableTimeSlots(hospital.id, date);

  const createBooking = useCreateBooking();

  const handleSubmit = async () => {
    if (!patientName.trim()) {
      toast.error("Please enter patient name");
      return;
    }
    if (!patientPhone.trim() || !/^[6-9]\d{9}$/.test(patientPhone)) {
      toast.error("Please enter a valid 10-digit Indian mobile number");
      return;
    }
    if (!patientAddress.trim()) {
      toast.error("Please enter patient address");
      return;
    }
    if (!timeSlot) {
      toast.error("Please select a time slot");
      return;
    }

    try {
      const bookingId = await createBooking.mutateAsync({
        hospitalId: hospital.id,
        date,
        timeSlot,
        patientName: patientName.trim(),
        patientPhone: patientPhone.trim(),
        patientAddress: patientAddress.trim(),
        reasonForVisit: reasonForVisit.trim(),
      });
      setConfirmedBooking({
        bookingId,
        hospitalName: hospital.name,
        date,
        timeSlot,
        patientName: patientName.trim(),
        patientAddress: patientAddress.trim(),
        opFee: Number(hospital.opFee),
      });
    } catch {
      toast.error("Failed to book appointment. Please try again.");
    }
  };

  const handleReset = () => {
    setConfirmedBooking(null);
    setDate(today);
    setTimeSlot("");
    setPatientName("");
    setPatientPhone("");
    setPatientAddress("");
    setReasonForVisit("");
  };

  // ── Confirmation screen ────────────────────────────────────────────────────
  if (confirmedBooking) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm"
        data-ocid="op_booking.success_state"
      >
        <div className="h-1.5 bg-green-500" />
        <div className="p-6 md:p-8 text-center space-y-6">
          {/* Success icon */}
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              duration: 0.5,
              delay: 0.1,
              type: "spring",
              stiffness: 260,
              damping: 20,
            }}
            className="flex justify-center"
          >
            <div className="w-20 h-20 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2
                className="h-10 w-10 text-green-600"
                strokeWidth={2}
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.3 }}
          >
            <h2 className="font-display font-bold text-2xl text-foreground">
              Appointment Confirmed!
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Booking ID:{" "}
              <span className="font-bold text-foreground font-display">
                #{confirmedBooking.bookingId.toString()}
              </span>
            </p>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.3 }}
            className="bg-secondary/50 border border-border rounded-xl p-5 text-left space-y-4 max-w-sm mx-auto"
          >
            {/* Time — most prominent */}
            <div className="text-center pb-4 border-b border-border">
              <p className="text-xs text-muted-foreground uppercase tracking-wide mb-1">
                Appointment Time
              </p>
              <p className="font-display font-bold text-4xl text-primary leading-none">
                {confirmedBooking.timeSlot}
              </p>
              <p className="text-sm text-foreground mt-2 font-medium">
                {formatDate(confirmedBooking.date)}
              </p>
            </div>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <Hospital className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Hospital</p>
                  <p className="text-sm font-semibold text-foreground">
                    {confirmedBooking.hospitalName}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <IndianRupee className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">
                    OP Consultation Fee
                  </p>
                  <p className="text-sm font-bold text-primary">
                    ₹{confirmedBooking.opFee.toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <User className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Patient</p>
                  <p className="text-sm font-semibold text-foreground">
                    {confirmedBooking.patientName}
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <Home className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">Address</p>
                  <p className="text-sm text-foreground">
                    {confirmedBooking.patientAddress}
                  </p>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.45, duration: 0.3 }}
            className="text-xs text-muted-foreground"
          >
            Please arrive{" "}
            <span className="font-semibold text-foreground">15 minutes</span>{" "}
            before your appointment with a valid ID.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.3 }}
            className="flex gap-3 justify-center"
          >
            <Button
              variant="outline"
              onClick={handleReset}
              data-ocid="op_booking.secondary_button"
              className="border-border hover:border-primary hover:text-primary"
            >
              Book Another
            </Button>
            <Link to="/my-bookings">
              <Button
                className="gradient-card-teal text-white border-0 hover:opacity-90 font-medium"
                data-ocid="op_booking.primary_button"
              >
                View My Bookings
              </Button>
            </Link>
          </motion.div>
        </div>
      </motion.div>
    );
  }

  // ── Login required ─────────────────────────────────────────────────────────
  if (!isAuthenticated) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center space-y-5">
        <div className="w-14 h-14 rounded-full bg-secondary flex items-center justify-center mx-auto">
          <User className="h-7 w-7 text-primary" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-lg text-foreground">
            Login to Book Appointment
          </h3>
          <p className="text-sm text-muted-foreground mt-1 max-w-xs mx-auto">
            Please log in to book an OP consultation at {hospital.name}
          </p>
        </div>
        <Button
          onClick={login}
          className="gradient-accent text-white border-0 hover:opacity-90 px-6"
          data-ocid="op_booking.primary_button"
        >
          Login to Continue
        </Button>
      </div>
    );
  }

  // ── Booking form ───────────────────────────────────────────────────────────
  return (
    <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
      <div className="h-1.5 gradient-card-teal" />
      <div className="p-6 md:p-8">
        <div className="flex items-center gap-2 mb-6">
          <Calendar className="h-5 w-5 text-primary" />
          <h2 className="font-display font-bold text-xl text-foreground">
            Book OP Appointment
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Patient Name */}
          <div className="space-y-2">
            <Label
              htmlFor="op-patient-name"
              className="text-sm font-medium flex items-center gap-1.5"
            >
              <User className="h-3.5 w-3.5" />
              Patient Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="op-patient-name"
              placeholder="Full name of patient"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              data-ocid="op_booking.input"
            />
          </div>

          {/* Mobile Number */}
          <div className="space-y-2">
            <Label
              htmlFor="op-patient-phone"
              className="text-sm font-medium flex items-center gap-1.5"
            >
              <Phone className="h-3.5 w-3.5" />
              Mobile Number <span className="text-destructive">*</span>
            </Label>
            <div className="flex gap-2">
              <div className="flex items-center px-3 rounded-md border border-input bg-muted text-sm text-muted-foreground shrink-0">
                +91
              </div>
              <Input
                id="op-patient-phone"
                placeholder="10-digit mobile number"
                value={patientPhone}
                onChange={(e) =>
                  setPatientPhone(
                    e.target.value.replace(/\D/g, "").slice(0, 10),
                  )
                }
                data-ocid="op_booking.input"
              />
            </div>
          </div>

          {/* Patient Address */}
          <div className="space-y-2 md:col-span-2">
            <Label
              htmlFor="op-patient-address"
              className="text-sm font-medium flex items-center gap-1.5"
            >
              <Home className="h-3.5 w-3.5" />
              Patient Address <span className="text-destructive">*</span>
            </Label>
            <Textarea
              id="op-patient-address"
              placeholder="Full address for appointment records"
              value={patientAddress}
              onChange={(e) => setPatientAddress(e.target.value)}
              rows={3}
              data-ocid="op_booking.address_textarea"
            />
          </div>

          {/* Date */}
          <div className="space-y-2">
            <Label
              htmlFor="op-date"
              className="text-sm font-medium flex items-center gap-1.5"
            >
              <Calendar className="h-3.5 w-3.5" />
              Appointment Date <span className="text-destructive">*</span>
            </Label>
            <Input
              id="op-date"
              type="date"
              min={today}
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTimeSlot("");
              }}
              data-ocid="op_booking.input"
            />
          </div>

          {/* Time Slot */}
          <div className="space-y-2">
            <Label className="text-sm font-medium flex items-center gap-1.5">
              <Clock className="h-3.5 w-3.5" />
              Time Slot <span className="text-destructive">*</span>
            </Label>
            {timeSlotsLoading ? (
              <Skeleton
                className="h-10 w-full"
                data-ocid="op_booking.loading_state"
              />
            ) : (
              <Select
                value={timeSlot}
                onValueChange={setTimeSlot}
                disabled={!date}
              >
                <SelectTrigger data-ocid="op_booking.select">
                  <SelectValue placeholder="Choose a time slot" />
                </SelectTrigger>
                <SelectContent>
                  {(timeSlots ?? []).length === 0 ? (
                    <SelectItem value="_none" disabled>
                      No slots available for this date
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

          {/* Reason for Visit */}
          <div className="space-y-2 md:col-span-2">
            <Label
              htmlFor="op-reason"
              className="text-sm font-medium flex items-center gap-1.5"
            >
              Reason for Visit{" "}
              <span className="text-muted-foreground text-xs font-normal">
                (optional)
              </span>
            </Label>
            <Textarea
              id="op-reason"
              placeholder="Briefly describe your symptoms or reason for the visit (max 200 chars)"
              value={reasonForVisit}
              onChange={(e) => setReasonForVisit(e.target.value.slice(0, 200))}
              rows={3}
              data-ocid="op_booking.textarea"
            />
            <p className="text-xs text-muted-foreground text-right">
              {reasonForVisit.length}/200
            </p>
          </div>
        </div>

        {/* Fee Summary */}
        <div className="mt-6 p-4 rounded-xl bg-primary/5 border border-primary/20">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs text-muted-foreground uppercase tracking-wide font-medium">
                OP Consultation Fee
              </p>
              <p className="text-sm text-muted-foreground mt-0.5">
                at {hospital.name}
              </p>
            </div>
            <div className="text-right">
              <p className="font-display font-bold text-3xl text-primary">
                ₹{Number(hospital.opFee).toLocaleString("en-IN")}
              </p>
            </div>
          </div>
        </div>

        {/* Submit */}
        <Button
          onClick={() => void handleSubmit()}
          disabled={
            createBooking.isPending ||
            !timeSlot ||
            !patientName.trim() ||
            !patientPhone.trim() ||
            !patientAddress.trim()
          }
          data-ocid="op_booking.submit_button"
          className="w-full mt-5 gradient-card-teal text-white border-0 hover:opacity-90 font-semibold text-base h-12 transition-opacity"
        >
          {createBooking.isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Confirming...
            </>
          ) : (
            `Confirm & Pay ₹${Number(hospital.opFee).toLocaleString("en-IN")}`
          )}
        </Button>
      </div>
    </div>
  );
}
