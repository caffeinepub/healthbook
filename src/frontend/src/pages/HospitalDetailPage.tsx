import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import { AlertCircle, ChevronLeft, MapPin, Package, Phone } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import type { HealthPackage } from "../backend.d";
import { BookingDialog } from "../components/BookingDialog";
import { PackageCard } from "../components/PackageCard";
import { StarRating } from "../components/StarRating";
import { SAMPLE_HOSPITALS, SAMPLE_PACKAGES } from "../data/sampleData";
import { useInternetIdentity } from "../hooks/useInternetIdentity";
import { useGetHealthPackages, useGetHospital } from "../hooks/useQueries";

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.07 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

export function HospitalDetailPage() {
  const params = useParams({ strict: false }) as { id?: string };
  const id = params.id;
  const navigate = useNavigate();
  const { identity, login } = useInternetIdentity();
  const isAuthenticated = !!identity;

  const hospitalId = id ? BigInt(id) : null;
  const { data: hospital, isLoading: hospitalLoading } =
    useGetHospital(hospitalId);
  const { data: packages, isLoading: packagesLoading } = useGetHealthPackages();

  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<HealthPackage | null>(
    null,
  );

  // Fall back to sample data
  const displayHospital =
    hospital ?? SAMPLE_HOSPITALS.find((h) => h.id.toString() === id) ?? null;

  const allPackages =
    packages && packages.length > 0 ? packages : SAMPLE_PACKAGES;

  const hospitalPackages = displayHospital
    ? allPackages.filter((pkg) => displayHospital.packages.includes(pkg.id))
    : allPackages.slice(0, 3);

  const handleBookNow = (pkg: HealthPackage) => {
    setSelectedPackage(pkg);
    setBookingOpen(true);
  };

  if (hospitalLoading) {
    return (
      <main className="container mx-auto px-4 md:px-6 py-8">
        <Skeleton className="h-6 w-32 mb-6" />
        <Skeleton className="h-48 rounded-2xl mb-8" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-44 rounded-xl" />
          ))}
        </div>
      </main>
    );
  }

  if (!displayHospital) {
    return (
      <main className="container mx-auto px-4 md:px-6 py-8">
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <AlertCircle className="h-12 w-12 text-muted-foreground mb-4" />
          <h2 className="font-display font-bold text-xl text-foreground mb-2">
            Hospital Not Found
          </h2>
          <p className="text-muted-foreground text-sm mb-6">
            The hospital you're looking for doesn't exist.
          </p>
          <Button
            onClick={() => void navigate({ to: "/hospitals" })}
            variant="outline"
          >
            Browse Hospitals
          </Button>
        </div>
      </main>
    );
  }

  return (
    <main className="container mx-auto px-4 md:px-6 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
        <Link
          to="/hospitals"
          className="hover:text-primary transition-colors flex items-center gap-1"
        >
          <ChevronLeft className="h-4 w-4" />
          Hospitals
        </Link>
        <span>/</span>
        <span className="text-foreground font-medium truncate">
          {displayHospital.name}
        </span>
      </div>

      {/* Hospital Header Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-card border border-border rounded-2xl overflow-hidden mb-8 shadow-sm"
      >
        {/* Top teal banner */}
        <div className="h-3 gradient-card-teal" />

        <div className="p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="flex-1">
              <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground leading-tight">
                {displayHospital.name}
              </h1>

              <div className="flex flex-wrap items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <span>
                    {displayHospital.address}, {displayHospital.city},{" "}
                    {displayHospital.state}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-muted-foreground text-sm mt-2">
                <Phone className="h-4 w-4 shrink-0 text-primary" />
                <a
                  href={`tel:${displayHospital.phone}`}
                  className="hover:text-primary transition-colors"
                >
                  {displayHospital.phone}
                </a>
              </div>

              <div className="flex flex-wrap gap-1.5 mt-4">
                {displayHospital.specialties.map((specialty) => (
                  <Badge
                    key={specialty}
                    variant="secondary"
                    className="text-xs"
                  >
                    {specialty}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="shrink-0 flex flex-col items-start md:items-end gap-2">
              <StarRating rating={displayHospital.rating} size="md" />
              <div className="text-xs text-muted-foreground">
                {displayHospital.packages.length} package
                {displayHospital.packages.length !== 1 ? "s" : ""} available
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Packages Section */}
      <div className="mb-6">
        <div className="flex items-center gap-2 mb-6">
          <Package className="h-5 w-5 text-primary" />
          <h2 className="font-display font-bold text-xl text-foreground">
            Available Health Packages
          </h2>
        </div>

        {!isAuthenticated && (
          <div className="mb-5 p-4 rounded-xl bg-secondary/50 border border-border flex items-center gap-3">
            <AlertCircle className="h-5 w-5 text-primary shrink-0" />
            <p className="text-sm text-foreground flex-1">
              Please{" "}
              <button
                type="button"
                onClick={login}
                className="text-primary font-medium hover:underline"
              >
                login
              </button>{" "}
              to book an appointment
            </p>
          </div>
        )}

        {packagesLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-44 rounded-xl" />
            ))}
          </div>
        ) : hospitalPackages.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-center bg-card border border-border rounded-xl">
            <Package className="h-10 w-10 text-muted-foreground mb-3" />
            <h3 className="font-display font-semibold text-foreground">
              No packages available
            </h3>
            <p className="text-muted-foreground text-sm mt-1">
              Check back soon for health packages at this hospital.
            </p>
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {hospitalPackages.map((pkg, i) => (
              <motion.div key={pkg.id.toString()} variants={itemVariants}>
                <div data-ocid={`hospital_detail.book_button.${i + 1}`}>
                  <PackageCard
                    pkg={pkg}
                    onBookNow={isAuthenticated ? handleBookNow : undefined}
                    showBook={true}
                  />
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>

      {/* Booking Dialog */}
      {displayHospital && (
        <BookingDialog
          open={bookingOpen}
          onOpenChange={setBookingOpen}
          hospital={displayHospital}
          selectedPackage={selectedPackage}
        />
      )}
    </main>
  );
}
