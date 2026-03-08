import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Activity,
  Clock,
  Eye,
  Heart,
  Scan,
  Smile,
  User,
  Zap,
} from "lucide-react";
import { motion } from "motion/react";

// Local type for display-only packages (not from backend)
export interface DisplayPackage {
  id: bigint;
  name: string;
  description: string;
  price: bigint;
  durationMinutes: bigint;
  category: string;
}

const CATEGORY_ICONS: Record<
  string,
  React.ComponentType<{ className?: string }>
> = {
  "Full Body": Activity,
  Cardiac: Heart,
  Diabetes: Zap,
  Vision: Eye,
  Women: Smile,
  Executive: Scan,
  default: User,
};

const CATEGORY_COLORS: Record<string, string> = {
  "Full Body": "text-blue-500 bg-blue-50",
  Cardiac: "text-red-500 bg-red-50",
  Diabetes: "text-yellow-600 bg-yellow-50",
  Vision: "text-purple-500 bg-purple-50",
  Women: "text-pink-500 bg-pink-50",
  Executive: "text-teal-600 bg-teal-50",
  default: "text-gray-500 bg-gray-50",
};

interface PackageCardProps {
  pkg: DisplayPackage;
  onBookNow?: (pkg: DisplayPackage) => void;
  ocid?: string;
  showBook?: boolean;
}

export function PackageCard({
  pkg,
  onBookNow,
  ocid,
  showBook = true,
}: PackageCardProps) {
  const Icon = CATEGORY_ICONS[pkg.category] ?? CATEGORY_ICONS.default;
  const colorClass = CATEGORY_COLORS[pkg.category] ?? CATEGORY_COLORS.default;

  return (
    <motion.div
      whileHover={{ y: -3 }}
      transition={{ duration: 0.2, ease: "easeOut" }}
    >
      <Card
        className="border-border bg-card shadow-sm hover:shadow-md transition-shadow duration-200 h-full flex flex-col"
        data-ocid={ocid}
      >
        <CardContent className="p-5 flex flex-col flex-1 gap-3">
          {/* Category icon + badge */}
          <div className="flex items-start justify-between">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${colorClass}`}
            >
              <Icon className="h-5 w-5" />
            </div>
            <Badge
              variant="outline"
              className="text-xs text-muted-foreground border-border"
            >
              {pkg.category}
            </Badge>
          </div>

          {/* Name + Description */}
          <div>
            <h3 className="font-display font-semibold text-sm text-card-foreground leading-tight">
              {pkg.name}
            </h3>
            <p className="text-xs text-muted-foreground mt-1 line-clamp-2 leading-relaxed">
              {pkg.description}
            </p>
          </div>

          {/* Duration */}
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Clock className="h-3 w-3 shrink-0" />
            <span>{Number(pkg.durationMinutes)} mins</span>
          </div>

          {/* Price + CTA */}
          <div className="mt-auto pt-2 flex items-center justify-between gap-2">
            <div>
              <span className="text-xl font-display font-bold text-primary">
                ₹{Number(pkg.price).toLocaleString("en-IN")}
              </span>
            </div>
            {showBook && onBookNow && (
              <Button
                size="sm"
                onClick={() => onBookNow(pkg)}
                data-ocid={
                  ocid
                    ? `${ocid.replace(".card", "")}.primary_button`
                    : undefined
                }
                className="gradient-accent text-white border-0 hover:opacity-90 transition-opacity text-xs font-medium shrink-0"
              >
                Book Now
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}
