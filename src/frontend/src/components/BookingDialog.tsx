import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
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
import { Calendar, Clock, Loader2, Phone, User } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { HealthPackage, Hospital } from "../backend.d";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import {
  useCreateBooking,
  useGetAvailableTimeSlots,
} from "../hooks/useQueries";

interface BookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  hospital: Hospital;
  selectedPackage: HealthPackage | null;
}

export function BookingDialog({
  open,
  onOpenChange,
  hospital,
  selectedPackage,
}: BookingDialogProps) {
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const today = new Date().toISOString().split("T")[0];
  const [date, setDate] = useState(today);
  const [timeSlot, setTimeSlot] = useState("");
  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("");

  const { data: timeSlots, isLoading: timeSlotsLoading } =
    useGetAvailableTimeSlots(open ? hospital.id : null, date);

  const createBooking = useCreateBooking();

  const handleConfirm = async () => {
    if (!selectedPackage) return;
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
      toast.success("Appointment booked successfully!");
      onOpenChange(false);
      setDate(today);
      setTimeSlot("");
      setPatientName("");
      setPatientPhone("");
    } catch {
      toast.error("Failed to book appointment. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="sm:max-w-md"
        data-ocid="hospital_detail.booking_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Book Appointment
          </DialogTitle>
          <DialogDescription className="text-sm text-muted-foreground">
            {selectedPackage?.name} at {hospital.name}
          </DialogDescription>
        </DialogHeader>

        {!isAuthenticated ? (
          <div className="py-6 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mx-auto">
              <User className="h-6 w-6 text-primary" />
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
        ) : (
          <div className="space-y-4 py-2">
            {/* Package Info */}
            {selectedPackage && (
              <div className="p-3 rounded-lg bg-secondary/50 border border-border">
                <p className="text-xs text-muted-foreground">
                  Selected Package
                </p>
                <p className="font-medium text-sm text-foreground">
                  {selectedPackage.name}
                </p>
                <p className="text-primary font-bold text-base font-display">
                  ₹{Number(selectedPackage.price).toLocaleString("en-IN")}
                </p>
              </div>
            )}

            {/* Date */}
            <div className="space-y-1.5">
              <Label
                htmlFor="booking-date"
                className="text-xs font-medium flex items-center gap-1.5"
              >
                <Calendar className="h-3.5 w-3.5" />
                Select Date
              </Label>
              <Input
                id="booking-date"
                type="date"
                min={today}
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setTimeSlot("");
                }}
                data-ocid="hospital_detail.date_input"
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
                <div className="space-y-2">
                  <Skeleton className="h-10 w-full" />
                </div>
              ) : (
                <Select
                  value={timeSlot}
                  onValueChange={setTimeSlot}
                  disabled={!date}
                >
                  <SelectTrigger data-ocid="hospital_detail.timeslot_select">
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
              <Label
                htmlFor="patient-name"
                className="text-xs font-medium flex items-center gap-1.5"
              >
                <User className="h-3.5 w-3.5" />
                Patient Name
              </Label>
              <Input
                id="patient-name"
                placeholder="Full name of patient"
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                data-ocid="hospital_detail.patient_name_input"
                className="text-sm"
              />
            </div>

            {/* Patient Phone */}
            <div className="space-y-1.5">
              <Label
                htmlFor="patient-phone"
                className="text-xs font-medium flex items-center gap-1.5"
              >
                <Phone className="h-3.5 w-3.5" />
                Mobile Number
              </Label>
              <div className="flex gap-2">
                <div className="flex items-center px-3 rounded-md border border-input bg-muted text-sm text-muted-foreground">
                  +91
                </div>
                <Input
                  id="patient-phone"
                  placeholder="10-digit mobile number"
                  value={patientPhone}
                  onChange={(e) =>
                    setPatientPhone(
                      e.target.value.replace(/\D/g, "").slice(0, 10),
                    )
                  }
                  data-ocid="hospital_detail.patient_phone_input"
                  className="text-sm flex-1"
                />
              </div>
            </div>
          </div>
        )}

        {isAuthenticated && (
          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              data-ocid="hospital_detail.cancel_button"
              className="text-sm"
            >
              Cancel
            </Button>
            <Button
              onClick={() => void handleConfirm()}
              disabled={
                createBooking.isPending ||
                !timeSlot ||
                !patientName ||
                !patientPhone
              }
              data-ocid="hospital_detail.confirm_button"
              className="gradient-accent text-white border-0 hover:opacity-90 text-sm"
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
          </DialogFooter>
        )}
      </DialogContent>
    </Dialog>
  );
}
