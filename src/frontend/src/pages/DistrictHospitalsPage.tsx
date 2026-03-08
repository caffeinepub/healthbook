import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, useNavigate, useParams } from "@tanstack/react-router";
import {
  ArrowLeft,
  Building2,
  ExternalLink,
  Hospital,
  IndianRupee,
  MapPin,
  Phone,
} from "lucide-react";
import { motion } from "motion/react";
import type { Hospital as HospitalType } from "../backend.d";
import { StarRating } from "../components/StarRating";
import { SAMPLE_HOSPITALS } from "../data/sampleData";

// ─── Hospital card for district page ────────────────────────────────────────

interface DistrictHospitalCardProps {
  hospital: HospitalType;
  index: number;
}

function DistrictHospitalCard({ hospital, index }: DistrictHospitalCardProps) {
  const navigate = useNavigate();
  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    `${hospital.address}, ${hospital.city}, ${hospital.state}`,
  )}`;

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
            <div className="flex items-start gap-2 flex-wrap mb-1">
              <h3 className="font-display font-semibold text-base text-card-foreground leading-tight">
                {hospital.name}
              </h3>
              {hospital.hospitalType && (
                <Badge
                  className={`text-xs shrink-0 ${
                    hospital.hospitalType === "government"
                      ? "bg-green-100 text-green-700 border-green-200 border"
                      : "bg-blue-100 text-blue-700 border-blue-200 border"
                  }`}
                >
                  <Building2 className="h-2.5 w-2.5 mr-1" />
                  {hospital.hospitalType === "government" ? "Govt" : "Private"}
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1 text-muted-foreground text-xs">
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

        {/* Address + Maps */}
        <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <MapPin className="h-3 w-3 shrink-0 mt-0.5 text-primary" />
          <span className="line-clamp-2 flex-1">{hospital.address}</span>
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

        {/* OP Fee */}
        <div className="flex items-center gap-1.5 text-sm font-semibold text-primary">
          <IndianRupee className="h-3.5 w-3.5 shrink-0" />
          <span>OP Fee: ₹{Number(hospital.opFee).toLocaleString("en-IN")}</span>
        </div>

        {/* CTAs */}
        <div className="mt-auto pt-1 flex flex-col gap-2">
          <Button
            size="sm"
            onClick={() =>
              void navigate({
                to: "/hospitals/$id",
                params: { id: hospital.id.toString() },
              })
            }
            data-ocid={`district_hospitals.primary_button.${index + 1}`}
            className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-medium text-sm"
          >
            Book Appointment
          </Button>
          <a
            href={mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground hover:text-primary transition-colors py-1"
            data-ocid={`district_hospitals.map_marker.${index + 1}`}
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            View on Google Maps
          </a>
        </div>
      </div>
    </motion.div>
  );
}

// ─── Main page ───────────────────────────────────────────────────────────────

export function DistrictHospitalsPage() {
  const params = useParams({ strict: false }) as {
    district?: string;
    state?: string;
  };
  // Support both /districts/:state/:district and /districts/:district
  const district = params.district ?? "";

  const hospitals = SAMPLE_HOSPITALS.filter(
    (h) =>
      h.city.toLowerCase() === district.toLowerCase() ||
      h.district?.toLowerCase() === district.toLowerCase(),
  );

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
          data-ocid="district_hospitals.link"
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
            <MapPin className="h-4 w-4 text-white" />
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
                data-ocid="district_hospitals.secondary_button"
              >
                Browse All Districts
              </Button>
            </Link>
            <Link to="/hospitals">
              <Button
                className="gradient-card-teal text-white border-0 hover:opacity-90"
                data-ocid="district_hospitals.primary_button"
              >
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
            />
          ))}
        </div>
      )}
    </main>
  );
}
