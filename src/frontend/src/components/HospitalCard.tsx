import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "@tanstack/react-router";
import { MapPin, Phone } from "lucide-react";
import { motion } from "motion/react";
import type { Hospital } from "../backend.d";
import { StarRating } from "./StarRating";

interface HospitalCardProps {
  hospital: Hospital;
  ocid?: string;
}

export function HospitalCard({ hospital, ocid }: HospitalCardProps) {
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
              <h3 className="font-display font-semibold text-base text-card-foreground leading-tight truncate">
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

          {/* Packages count */}
          <p className="text-xs text-muted-foreground">
            {hospital.packages.length} health package
            {hospital.packages.length !== 1 ? "s" : ""} available
          </p>

          {/* CTA */}
          <div className="mt-auto pt-1">
            <Link to="/hospitals/$id" params={{ id: hospital.id.toString() }}>
              <Button
                className="w-full gradient-card-teal text-white border-0 hover:opacity-90 transition-opacity font-medium"
                size="sm"
              >
                View Packages
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
