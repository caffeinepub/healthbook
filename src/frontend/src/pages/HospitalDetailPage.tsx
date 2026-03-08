import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  AlertCircle,
  Building2,
  ChevronLeft,
  ExternalLink,
  IndianRupee,
  MapPin,
  Phone,
} from "lucide-react";
import { motion } from "motion/react";
import { OPBookingForm } from "../components/OPBookingForm";
import { StarRating } from "../components/StarRating";
import { SAMPLE_HOSPITALS } from "../data/sampleData";
import { useGetHospital } from "../hooks/useQueries";

export function HospitalDetailPage() {
  const params = useParams({ strict: false }) as { id?: string };
  const id = params.id;
  const navigate = useNavigate();

  const hospitalId = id ? BigInt(id) : null;
  const { data: hospital, isLoading: hospitalLoading } =
    useGetHospital(hospitalId);

  // Fall back to sample data
  const displayHospital =
    hospital ?? SAMPLE_HOSPITALS.find((h) => h.id.toString() === id) ?? null;

  const mapsUrl = displayHospital
    ? `https://maps.google.com/?q=${encodeURIComponent(
        `${displayHospital.address}, ${displayHospital.city}, ${displayHospital.state}`,
      )}`
    : "#";

  if (hospitalLoading) {
    return (
      <main className="container mx-auto px-4 md:px-6 py-8">
        <Skeleton className="h-6 w-32 mb-6" />
        <Skeleton className="h-56 rounded-2xl mb-8" />
        <Skeleton className="h-80 rounded-2xl" />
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
          data-ocid="hospital_detail.link"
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
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-5">
            <div className="flex-1">
              <div className="flex items-start gap-3 flex-wrap">
                <h1 className="font-display font-bold text-2xl md:text-3xl text-foreground leading-tight flex-1">
                  {displayHospital.name}
                </h1>
                {displayHospital.hospitalType && (
                  <Badge
                    className={`text-sm shrink-0 mt-1 ${
                      displayHospital.hospitalType === "government"
                        ? "bg-green-100 text-green-700 border-green-200 border"
                        : "bg-blue-100 text-blue-700 border-blue-200 border"
                    }`}
                  >
                    <Building2 className="h-3 w-3 mr-1" />
                    {displayHospital.hospitalType === "government"
                      ? "Government"
                      : "Private"}
                  </Badge>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-3">
                <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                  <MapPin className="h-4 w-4 shrink-0 text-primary" />
                  <span>
                    {displayHospital.address}, {displayHospital.city},{" "}
                    {displayHospital.state}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 mt-2">
                <div className="flex items-center gap-1.5 text-muted-foreground text-sm">
                  <Phone className="h-4 w-4 shrink-0 text-primary" />
                  <a
                    href={`tel:${displayHospital.phone}`}
                    className="hover:text-primary transition-colors"
                  >
                    {displayHospital.phone}
                  </a>
                </div>

                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 text-sm text-primary hover:underline transition-colors"
                  data-ocid="hospital_detail.map_marker"
                >
                  <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  View on Google Maps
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

            <div className="shrink-0 flex flex-col items-start md:items-end gap-3">
              <StarRating rating={displayHospital.rating} size="md" />
              <div className="flex items-center gap-1.5 bg-primary/10 border border-primary/20 rounded-lg px-3 py-2">
                <IndianRupee className="h-4 w-4 text-primary shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground leading-none">
                    OP Consultation Fee
                  </p>
                  <p className="font-display font-bold text-xl text-primary leading-tight">
                    ₹{Number(displayHospital.opFee).toLocaleString("en-IN")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Inline OP Booking Form */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.1 }}
      >
        <OPBookingForm hospital={displayHospital} />
      </motion.div>
    </main>
  );
}
