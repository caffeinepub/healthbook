import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  Building2,
  CalendarDays,
  Clock,
  IndianRupee,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { SAMPLE_HOSPITALS } from "../data/sampleData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCancelBooking, useGetMyBookings } from "../hooks/useQueries";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

function getStatusColor(status: string) {
  switch (status.toLowerCase()) {
    case "confirmed":
      return "bg-green-100 text-green-700 border-green-200";
    case "cancelled":
      return "bg-red-100 text-red-700 border-red-200";
    case "completed":
      return "bg-blue-100 text-blue-700 border-blue-200";
    default:
      return "bg-gray-100 text-gray-700 border-gray-200";
  }
}

export function BookingsPage() {
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const { data: bookings, isLoading } = useGetMyBookings();
  const cancelBooking = useCancelBooking();

  const [cancelDialogOpen, setCancelDialogOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState<bigint | null>(
    null,
  );

  const handleCancelClick = (bookingId: bigint) => {
    setSelectedBookingId(bookingId);
    setCancelDialogOpen(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedBookingId) return;
    try {
      await cancelBooking.mutateAsync(selectedBookingId);
      toast.success("Booking cancelled successfully");
      setCancelDialogOpen(false);
      setSelectedBookingId(null);
    } catch {
      toast.error("Failed to cancel booking. Please try again.");
    }
  };

  const getHospitalName = (hospitalId: bigint) => {
    const sample = SAMPLE_HOSPITALS.find((h) => h.id === hospitalId);
    return sample?.name ?? `Hospital #${hospitalId.toString()}`;
  };

  // Require login
  if (!isAuthenticated) {
    return (
      <main className="container mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <div className="w-16 h-16 rounded-2xl gradient-card-teal flex items-center justify-center mb-5 shadow-lg">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-2">
            Login to View Bookings
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Please log in to view and manage your health checkup appointments.
          </p>
          <Button
            onClick={login}
            className="gradient-accent text-white border-0 hover:opacity-90 font-medium px-6"
            data-ocid="nav.login_button"
          >
            Login
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 md:px-6 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl text-foreground">
          My Bookings
        </h1>
        <p className="text-muted-foreground text-sm mt-2">
          Manage your health checkup appointments
        </p>
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="space-y-4" data-ocid="bookings.loading_state">
          {Array.from({ length: 3 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton placeholders
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : !bookings || bookings.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="bookings.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-2">
            No Bookings Yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            You haven't booked any OP appointments. Find a hospital and get
            started!
          </p>
          <Button
            onClick={() => void navigate({ to: "/hospitals" })}
            className="gradient-card-teal text-white border-0 hover:opacity-90 font-medium"
            data-ocid="bookings.primary_button"
          >
            Find Hospitals
          </Button>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="space-y-4"
        >
          <AnimatePresence>
            {bookings.map((booking, i) => (
              <motion.div
                key={booking.id.toString()}
                variants={itemVariants}
                exit={{ opacity: 0, x: -20 }}
                layout
                data-ocid={`bookings.item.${i + 1}`}
                className="bg-card border border-border rounded-xl shadow-sm overflow-hidden"
              >
                {/* Left accent */}
                <div className="flex">
                  <div
                    className={`w-1.5 shrink-0 ${
                      booking.status === "confirmed"
                        ? "bg-green-500"
                        : booking.status === "cancelled"
                          ? "bg-red-500"
                          : "bg-blue-500"
                    }`}
                  />
                  <div className="flex-1 p-5">
                    <div className="flex items-start justify-between gap-3 flex-wrap">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-2">
                          <h3 className="font-display font-semibold text-base text-foreground truncate">
                            {getHospitalName(booking.hospitalId)}
                          </h3>
                          <Badge
                            className={`text-xs border capitalize shrink-0 ${getStatusColor(booking.status)}`}
                          >
                            {booking.status}
                          </Badge>
                        </div>

                        {/* OP Fee */}
                        <div className="flex items-center gap-1.5 text-sm font-semibold text-primary mb-3">
                          <IndianRupee className="h-3.5 w-3.5 shrink-0" />
                          <span>
                            OP Fee: ₹
                            {Number(booking.opFee).toLocaleString("en-IN")}
                          </span>
                        </div>

                        <div className="flex flex-wrap gap-4">
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />
                            <span>{booking.date}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                            <span>{booking.timeSlot}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                            <AlertCircle className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
                            <span>
                              {booking.patientName} · +91 {booking.patientPhone}
                            </span>
                          </div>
                        </div>

                        {booking.reasonForVisit && (
                          <div className="flex items-start gap-1.5 mt-2 text-xs text-muted-foreground">
                            <MessageSquare className="h-3.5 w-3.5 shrink-0 text-muted-foreground mt-0.5" />
                            <span className="line-clamp-2">
                              {booking.reasonForVisit}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Cancel button */}
                      {booking.status === "confirmed" && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleCancelClick(booking.id)}
                          data-ocid={`bookings.delete_button.${i + 1}`}
                          className="border-destructive text-destructive hover:bg-destructive hover:text-white transition-colors shrink-0"
                        >
                          Cancel
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent data-ocid="bookings.dialog">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              Cancel Appointment?
            </AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel this appointment? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel
              data-ocid="bookings.cancel_button"
              onClick={() => {
                setCancelDialogOpen(false);
                setSelectedBookingId(null);
              }}
            >
              Keep Appointment
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="bookings.confirm_button"
              onClick={() => void handleConfirmCancel()}
              disabled={cancelBooking.isPending}
              className="bg-destructive hover:bg-destructive/90 text-white"
            >
              {cancelBooking.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Cancelling...
                </>
              ) : (
                "Yes, Cancel"
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </main>
  );
}
