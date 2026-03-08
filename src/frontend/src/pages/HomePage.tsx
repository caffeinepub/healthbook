import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useNavigate } from "@tanstack/react-router";
import {
  CalendarDays,
  ChevronRight,
  Clock,
  Loader2,
  LocateFixed,
  MapPin,
  MapPinned,
  Search,
  Shield,
  Star,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { HospitalCard } from "../components/HospitalCard";
import { SAMPLE_HOSPITALS } from "../data/sampleData";
import { useListHospitals } from "../hooks/useQueries";

const containerVariants = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

async function detectNearbyCity(): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("geolocation_unsupported"));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`,
            { headers: { "Accept-Language": "en" } },
          );
          if (!res.ok) throw new Error("reverse_geocode_failed");
          const data = (await res.json()) as {
            address?: {
              city?: string;
              town?: string;
              district?: string;
              county?: string;
              state_district?: string;
            };
          };
          const addr = data.address ?? {};
          const city =
            addr.city ||
            addr.town ||
            addr.district ||
            addr.county ||
            addr.state_district;
          if (!city) throw new Error("city_not_found");
          resolve(city);
        } catch {
          reject(new Error("reverse_geocode_failed"));
        }
      },
      () => {
        reject(new Error("geolocation_denied"));
      },
      { timeout: 10000 },
    );
  });
}

export function HomePage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [nearMeLoading, setNearMeLoading] = useState(false);

  const { data: hospitals, isLoading: hospitalsLoading } = useListHospitals(
    0,
    6,
    null,
    null,
  );
  const displayHospitals =
    hospitals && hospitals.length > 0
      ? hospitals.slice(0, 6)
      : SAMPLE_HOSPITALS.slice(0, 6);

  const handleSearch = () => {
    if (searchQuery.trim()) {
      void navigate({
        to: "/hospitals",
        search: { search: searchQuery.trim() },
      });
    } else {
      void navigate({ to: "/hospitals" });
    }
  };

  const handleNearMe = async () => {
    setNearMeLoading(true);
    try {
      const city = await detectNearbyCity();
      setSearchQuery(city);
      void navigate({ to: "/hospitals", search: { search: city } });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "";
      if (msg === "geolocation_denied" || msg === "geolocation_unsupported") {
        toast.error(
          "Could not detect your location. Please allow location access.",
        );
      } else {
        toast.error(
          "Location detected but could not identify city. Please search manually.",
        );
      }
    } finally {
      setNearMeLoading(false);
    }
  };

  return (
    <main>
      {/* Hero Section */}
      <section className="relative overflow-hidden">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{
            backgroundImage:
              "url('/assets/generated/hero-health-bg.dim_1600x800.jpg')",
          }}
        />
        <div className="absolute inset-0 gradient-hero opacity-85" />

        {/* Decorative circles */}
        <div className="absolute top-10 right-10 w-64 h-64 rounded-full border border-white/5 opacity-40" />
        <div className="absolute -bottom-16 -left-16 w-96 h-96 rounded-full border border-white/5 opacity-30" />

        <div className="relative container mx-auto px-4 md:px-6 py-20 md:py-28">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-white/80 text-xs font-medium mb-6">
              <MapPin className="h-3 w-3 text-accent" />
              <span>Serving 500+ hospitals across India</span>
            </div>

            <h1 className="font-display font-bold text-4xl md:text-5xl lg:text-6xl text-white leading-tight mb-4">
              Book Health Checkups at{" "}
              <span className="text-gradient-teal">Top Hospitals</span> Across
              India
            </h1>

            <p className="text-white/70 text-lg mb-8 max-w-xl leading-relaxed">
              Find the best hospitals near you, compare health packages, and
              book your appointment in under 2 minutes.
            </p>

            {/* Search Bar */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="flex gap-2 bg-white/10 backdrop-blur-md p-2 rounded-xl border border-white/20 max-w-xl"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50" />
                <Input
                  placeholder="Search by city, district, state or hospital..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
                  data-ocid="home.search_input"
                  className="pl-9 bg-transparent border-0 text-white placeholder:text-white/40 focus-visible:ring-0 focus-visible:ring-offset-0 text-sm h-10"
                />
              </div>
              <Button
                variant="ghost"
                onClick={handleNearMe}
                disabled={nearMeLoading}
                data-ocid="home.near_me_button"
                className="shrink-0 h-10 text-white/80 hover:text-white hover:bg-white/10 flex items-center gap-1.5 px-3"
              >
                {nearMeLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <LocateFixed className="h-4 w-4" />
                )}
                <span className="hidden md:inline text-sm">Near Me</span>
              </Button>
              <Button
                onClick={handleSearch}
                data-ocid="home.search_button"
                className="gradient-accent text-white border-0 hover:opacity-90 px-5 h-10 font-medium"
              >
                Search
              </Button>
            </motion.div>

            {/* Popular searches */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="flex flex-wrap gap-2 mt-4"
            >
              {[
                "Mumbai",
                "Delhi",
                "Bangalore",
                "Chennai",
                "Hyderabad",
                "Pune",
                "Surat",
                "Kolkata",
              ].map((city) => (
                <button
                  type="button"
                  key={city}
                  onClick={() =>
                    void navigate({
                      to: "/hospitals",
                      search: { city },
                    })
                  }
                  className="text-xs text-white/60 hover:text-white/90 transition-colors px-2.5 py-1 rounded-full border border-white/15 hover:border-white/30 hover:bg-white/5"
                >
                  {city}
                </button>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-card border-b border-border">
        <div className="container mx-auto px-4 md:px-6 py-5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { icon: MapPin, value: "500+", label: "Hospitals" },
              { icon: Shield, value: "50+", label: "Cities" },
              { icon: Star, value: "4.7", label: "Avg Rating" },
              { icon: Clock, value: "2 min", label: "Avg Booking Time" },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i + 0.3 }}
                className="flex items-center gap-3"
              >
                <div className="w-9 h-9 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                  <stat.icon className="h-4 w-4 text-primary" />
                </div>
                <div>
                  <p className="font-display font-bold text-lg text-foreground leading-none">
                    {stat.value}
                  </p>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Hospitals */}
      <section className="container mx-auto px-4 md:px-6 py-14">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
              Featured Hospitals
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Top-rated hospitals trusted by millions
            </p>
          </div>
          <Button
            variant="ghost"
            onClick={() => void navigate({ to: "/hospitals" })}
            className="text-primary hover:text-primary/80 text-sm font-medium hidden sm:flex items-center gap-1"
          >
            View all
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        {hospitalsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton placeholders
              <Skeleton key={i} className="h-52 rounded-xl" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {displayHospitals.map((hospital, i) => (
              <motion.div key={hospital.id.toString()} variants={itemVariants}>
                <HospitalCard
                  hospital={hospital}
                  ocid={`home.hospital_card.${i + 1}`}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        <div className="text-center mt-8 sm:hidden">
          <Button
            variant="outline"
            onClick={() => void navigate({ to: "/hospitals" })}
            className="border-primary text-primary hover:bg-primary hover:text-white"
          >
            View all hospitals
          </Button>
        </div>
      </section>

      {/* Quick Access */}
      <section className="bg-secondary/30 py-14">
        <div className="container mx-auto px-4 md:px-6">
          <div className="mb-8">
            <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
              Quick Access
            </h2>
            <p className="text-muted-foreground text-sm mt-1">
              Jump straight to what you need
            </p>
          </div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 sm:grid-cols-3 gap-5 max-w-4xl"
          >
            {[
              {
                icon: MapPinned,
                title: "Find Hospitals Near Me",
                subtitle: "Discover hospitals using your current location",
                to: "/hospitals" as const,
                ocid: "home.quick_access_card.1",
                btnLabel: "Find Now",
              },
              {
                icon: MapPin,
                title: "Browse by District",
                subtitle: "Explore all hospitals across India by district",
                to: "/districts" as const,
                ocid: "home.quick_access_card.2",
                btnLabel: "Browse Districts",
              },
              {
                icon: CalendarDays,
                title: "My Appointments",
                subtitle: "View and manage all your booked appointments",
                to: "/my-bookings" as const,
                ocid: "home.quick_access_card.3",
                btnLabel: "View Dashboard",
              },
            ].map((item, i) => (
              <motion.div key={item.to} variants={itemVariants}>
                <Card
                  className="border-border bg-card shadow-sm hover:shadow-md transition-shadow h-full"
                  data-ocid={item.ocid}
                >
                  <CardContent className="p-6 flex flex-col h-full gap-4">
                    <div className="w-11 h-11 rounded-xl gradient-card-teal flex items-center justify-center shrink-0">
                      <item.icon className="h-5 w-5 text-white" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-display font-semibold text-base text-foreground mb-1">
                        {item.title}
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {item.subtitle}
                      </p>
                    </div>
                    <Button
                      onClick={() => void navigate({ to: item.to })}
                      data-ocid={`home.quick_access_button.${i + 1}`}
                      className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-medium text-sm"
                    >
                      {item.btnLabel}
                    </Button>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* How It Works */}
      <section className="container mx-auto px-4 md:px-6 py-14">
        <div className="text-center mb-10">
          <h2 className="font-display font-bold text-2xl md:text-3xl text-foreground">
            Book in 3 Simple Steps
          </h2>
          <p className="text-muted-foreground text-sm mt-2">
            Getting your health checkup has never been easier
          </p>
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
        >
          {[
            {
              step: "01",
              title: "Find a Hospital",
              desc: "Search hospitals in your city, district, or use Near Me to find the closest one.",
            },
            {
              step: "02",
              title: "Fill Appointment Form",
              desc: "Enter your details, pick a date and time slot — see the exact OP fee upfront.",
            },
            {
              step: "03",
              title: "Confirm & Pay",
              desc: "Pay the OP consultation fee, get a booking confirmation with date and time.",
            },
          ].map((step) => (
            <motion.div
              key={step.step}
              variants={itemVariants}
              className="relative text-center"
            >
              <div className="w-14 h-14 rounded-2xl gradient-card-teal flex items-center justify-center mx-auto mb-4 shadow-lg">
                <span className="font-display font-bold text-white text-xl">
                  {step.step}
                </span>
              </div>
              <h3 className="font-display font-semibold text-lg text-foreground mb-2">
                {step.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed max-w-xs mx-auto">
                {step.desc}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* CTA Banner */}
      <section className="gradient-hero relative overflow-hidden noise-overlay">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-4 right-20 w-32 h-32 rounded-full border-2 border-white/20" />
          <div className="absolute bottom-4 left-10 w-20 h-20 rounded-full border border-white/20" />
        </div>
        <div className="relative container mx-auto px-4 md:px-6 py-14 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
          >
            <h2 className="font-display font-bold text-2xl md:text-3xl text-white mb-3">
              Your Health Is Your Greatest Wealth
            </h2>
            <p className="text-white/70 mb-6 max-w-md mx-auto text-sm">
              Don't wait for symptoms. Book a comprehensive health checkup today
              and stay ahead of your health.
            </p>
            <Button
              onClick={() => void navigate({ to: "/hospitals" })}
              size="lg"
              className="gradient-accent text-white border-0 hover:opacity-90 font-medium px-8"
            >
              Book Now
            </Button>
          </motion.div>
        </div>
      </section>
    </main>
  );
}
