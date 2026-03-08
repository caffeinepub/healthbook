import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useNavigate } from "@tanstack/react-router";
import {
  Building2,
  ExternalLink,
  IndianRupee,
  MapPin,
  Phone,
} from "lucide-react";
import { motion } from "motion/react";
import type { Hospital } from "../backend.d";
import { StarRating } from "./StarRating";

interface HospitalCardProps {
  hospital: Hospital;
  ocid?: string;
}

export function HospitalCard({ hospital, ocid }: HospitalCardProps) {
  const navigate = useNavigate();

  const mapsUrl = `https://maps.google.com/?q=${encodeURIComponent(
    `${hospital.address}, ${hospital.city}, ${hospital.state}`,
  )}`;

  const handleBookClick = () => {
    void navigate({
      to: "/hospitals/$id",
      params: { id: hospital.id.toString() },
    });
  };

  return (
    <motion.div
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Card
        className="overflow-hidden border-border bg-card shadow-sm hover:shadow-lg transition-shadow duration-200 h-full flex flex-col"
        data-ocid={ocid}
      >
        {/* Hospital color bar — teal gradient top section */}
        <div className="h-2 gradient-card-teal" />

        <CardContent className="p-5 flex flex-col flex-1 gap-4">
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
                    {hospital.hospitalType === "government"
                      ? "Government"
                      : "Private"}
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
                className="text-xs font-normal bg-secondary text-secondary-foreground"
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

          {/* OP Fee + Maps */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 text-sm font-semibold text-primary">
              <IndianRupee className="h-3.5 w-3.5 shrink-0" />
              <span>
                OP Fee: ₹{Number(hospital.opFee).toLocaleString("en-IN")}
              </span>
            </div>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-xs text-muted-foreground hover:text-primary transition-colors"
              onClick={(e) => e.stopPropagation()}
              data-ocid="hospital_card.map_marker"
            >
              <ExternalLink className="h-3 w-3 shrink-0" />
              <span>Map</span>
            </a>
          </div>

          {/* CTA */}
          <div className="mt-auto pt-1">
            <Button
              className="w-full gradient-card-teal text-white border-0 hover:opacity-90 transition-opacity font-medium"
              size="sm"
              onClick={handleBookClick}
              data-ocid="hospital_card.primary_button"
            >
              Book Appointment
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
