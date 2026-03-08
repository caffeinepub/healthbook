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
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Home,
  IndianRupee,
  Loader2,
  MessageSquare,
  Phone,
  PlusCircle,
  User,
  XCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { SAMPLE_HOSPITALS } from "../data/sampleData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useCancelBooking, useGetMyBookings } from "../hooks/useQueries";

function getStatusConfig(status: string) {
  switch (status.toLowerCase()) {
    case "confirmed":
      return {
        className: "bg-emerald-100 text-emerald-700 border-emerald-200",
        accentClass: "bg-emerald-500",
      };
    case "cancelled":
      return {
        className: "bg-red-100 text-red-700 border-red-200",
        accentClass: "bg-red-500",
      };
    case "completed":
      return {
        className: "bg-blue-100 text-blue-700 border-blue-200",
        accentClass: "bg-blue-500",
      };
    default:
      return {
        className: "bg-gray-100 text-gray-700 border-gray-200",
        accentClass: "bg-gray-400",
      };
  }
}

function getHospitalName(hospitalId: bigint): string {
  const sample = SAMPLE_HOSPITALS.find((h) => h.id === hospitalId);
  return sample?.name ?? `Hospital #${hospitalId.toString()}`;
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function PatientDashboardPage() {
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
      toast.success("Appointment cancelled successfully");
      setCancelDialogOpen(false);
      setSelectedBookingId(null);
    } catch {
      toast.error("Failed to cancel appointment. Please try again.");
    }
  };

  // Require login
  if (!isAuthenticated) {
    return (
      <main className="container mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="w-20 h-20 rounded-2xl gradient-card-teal flex items-center justify-center mb-6 shadow-lg">
            <User className="h-10 w-10 text-white" />
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground mb-2">
            Login to View Dashboard
          </h2>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            Please log in to access your health appointments and history.
          </p>
          <Button
            onClick={login}
            className="gradient-accent text-white border-0 hover:opacity-90 font-medium px-8"
            data-ocid="patient_dashboard.primary_button"
          >
            Login to Continue
          </Button>
        </div>
      </main>
    );
  }

  const sortedBookings = bookings
    ? [...bookings].sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    : [];

  const totalCount = sortedBookings.length;
  const confirmedCount = sortedBookings.filter(
    (b) => b.status === "confirmed",
  ).length;
  const cancelledCount = sortedBookings.filter(
    (b) => b.status === "cancelled",
  ).length;

  return (
    <main
      className="container mx-auto px-4 md:px-6 py-8"
      data-ocid="patient_dashboard.page"
    >
      {/* Page Header */}
      <div className="flex items-start justify-between gap-4 mb-8 flex-wrap">
        <div>
          <h1 className="font-display font-bold text-3xl md:text-4xl text-foreground">
            My Health Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-2">
            All your appointment history
          </p>
        </div>
        <Link to="/hospitals">
          <Button
            className="gradient-card-teal text-white border-0 hover:opacity-90 font-medium shrink-0"
            data-ocid="patient_dashboard.primary_button"
          >
            <PlusCircle className="h-4 w-4 mr-1.5" />
            Book Another Appointment
          </Button>
        </Link>
      </div>

      {/* Summary Stats */}
      {!isLoading && (
        <div className="grid grid-cols-3 gap-4 mb-8">
          <Card className="border-border bg-card shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="font-display font-bold text-3xl text-foreground">
                {totalCount}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Total Bookings
              </p>
            </CardContent>
          </Card>
          <Card className="border-border bg-card shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="font-display font-bold text-3xl text-emerald-600">
                {confirmedCount}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Confirmed</p>
            </CardContent>
          </Card>
          <Card className="border-border bg-card shadow-sm">
            <CardContent className="p-4 text-center">
              <p className="font-display font-bold text-3xl text-red-500">
                {cancelledCount}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Cancelled</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Loading */}
      {isLoading ? (
        <div className="space-y-4" data-ocid="patient_dashboard.loading_state">
          {Array.from({ length: 3 }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton placeholders
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      ) : sortedBookings.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="patient_dashboard.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-2">
            No Appointments Yet
          </h3>
          <p className="text-muted-foreground text-sm max-w-xs mb-6">
            You haven't booked any OP appointments yet. Find a hospital near you
            and get started!
          </p>
          <Button
            onClick={() => void navigate({ to: "/hospitals" })}
            className="gradient-card-teal text-white border-0 hover:opacity-90 font-medium"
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
            {sortedBookings.map((booking, i) => {
              const statusConfig = getStatusConfig(booking.status);
              return (
                <motion.div
                  key={booking.id.toString()}
                  variants={itemVariants}
                  exit={{ opacity: 0, x: -20 }}
                  layout
                  data-ocid={`patient_dashboard.item.${i + 1}`}
                  className="bg-card border border-border rounded-xl shadow-sm overflow-hidden"
                >
                  <div className="flex">
                    <div
                      className={`w-1.5 shrink-0 ${statusConfig.accentClass}`}
                    />
                    <div className="flex-1 p-5">
                      <div className="flex items-start justify-between gap-3 flex-wrap">
                        <div className="flex-1 min-w-0">
                          {/* Hospital Name + Status */}
                          <div className="flex items-center gap-2 flex-wrap mb-2">
                            <Building2 className="h-4 w-4 text-primary shrink-0" />
                            <Link
                              to="/hospitals/$id"
                              params={{ id: booking.hospitalId.toString() }}
                              className="font-display font-semibold text-base text-foreground hover:text-primary hover:underline transition-colors truncate"
                              data-ocid={`patient_dashboard.link.${i + 1}`}
                            >
                              {getHospitalName(booking.hospitalId)}
                            </Link>
                            <Badge
                              className={`text-xs border capitalize shrink-0 ${statusConfig.className}`}
                            >
                              {booking.status}
                            </Badge>
                          </div>

                          {/* OP Fee — prominently shown */}
                          <div className="flex items-center gap-1.5 mb-3">
                            <div className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-lg px-3 py-1.5">
                              <IndianRupee className="h-4 w-4 text-primary shrink-0" />
                              <span className="font-display font-bold text-base text-primary">
                                ₹{Number(booking.opFee).toLocaleString("en-IN")}
                              </span>
                              <span className="text-xs text-muted-foreground">
                                OP Fee Paid
                              </span>
                            </div>
                          </div>

                          {/* Date, Time */}
                          <div className="flex flex-wrap gap-4 mb-2">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />
                              <span>{booking.date}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                              <span>{booking.timeSlot}</span>
                            </div>
                          </div>

                          {/* Patient Details */}
                          <div className="flex flex-wrap gap-4">
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <User className="h-3.5 w-3.5 shrink-0" />
                              <span>{booking.patientName}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Phone className="h-3.5 w-3.5 shrink-0" />
                              <span>+91 {booking.patientPhone}</span>
                            </div>
                          </div>

                          {/* Address */}
                          {booking.patientAddress && (
                            <div className="flex items-start gap-1.5 mt-2 text-xs text-muted-foreground">
                              <Home className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                              <span className="line-clamp-2">
                                {booking.patientAddress}
                              </span>
                            </div>
                          )}

                          {/* Reason */}
                          {booking.reasonForVisit && (
                            <div className="flex items-start gap-1.5 mt-2 text-xs text-muted-foreground">
                              <MessageSquare className="h-3.5 w-3.5 shrink-0 mt-0.5" />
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
                            data-ocid={`patient_dashboard.delete_button.${i + 1}`}
                            className="border-destructive text-destructive hover:bg-destructive hover:text-white transition-colors shrink-0"
                          >
                            <XCircle className="h-4 w-4 mr-1.5" />
                            Cancel
                          </Button>
                        )}
                        {booking.status === "confirmed" && (
                          <CheckCircle2 className="h-4 w-4 text-emerald-500 shrink-0 hidden" />
                        )}
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      )}

      {/* Cancel Confirmation Dialog */}
      <AlertDialog open={cancelDialogOpen} onOpenChange={setCancelDialogOpen}>
        <AlertDialogContent data-ocid="patient_dashboard.dialog">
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
              data-ocid="patient_dashboard.cancel_button"
              onClick={() => {
                setCancelDialogOpen(false);
                setSelectedBookingId(null);
              }}
            >
              Keep Appointment
            </AlertDialogCancel>
            <AlertDialogAction
              data-ocid="patient_dashboard.confirm_button"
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
