import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate, useSearch } from "@tanstack/react-router";
import { Building2, Loader2, LocateFixed, Search } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { HospitalCard } from "../components/HospitalCard";
import {
  INDIAN_DISTRICTS,
  INDIAN_STATES,
  SAMPLE_HOSPITALS,
} from "../data/sampleData";
import { useListHospitals } from "../hooks/useQueries";

const PAGE_SIZE = 100;

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.06 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.35 } },
};

type HospitalsSearch = {
  search?: string;
  city?: string;
  state?: string;
  district?: string;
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

export function HospitalsPage() {
  const navigate = useNavigate();
  const searchParams = useSearch({ strict: false }) as HospitalsSearch;

  const initialCity = searchParams.search ?? searchParams.city ?? "";
  const initialState = searchParams.state ?? "";
  const initialDistrict = searchParams.district ?? "";

  const [page, setPage] = useState(0);
  const [searchText, setSearchText] = useState(initialCity);
  const [selectedState, setSelectedState] = useState(initialState);
  const [selectedDistrict, setSelectedDistrict] = useState(initialDistrict);
  const [appliedSearch, setAppliedSearch] = useState(initialCity);
  const [appliedState, setAppliedState] = useState(initialState);
  const [appliedDistrict, setAppliedDistrict] = useState(initialDistrict);
  const [nearMeLoading, setNearMeLoading] = useState(false);
  const [typeFilter, setTypeFilter] = useState<
    "all" | "private" | "government"
  >("all");

  useEffect(() => {
    const city = searchParams.search ?? searchParams.city ?? "";
    const state = searchParams.state ?? "";
    const district = searchParams.district ?? "";
    setSearchText(city);
    setAppliedSearch(city);
    setSelectedState(state);
    setAppliedState(state);
    setSelectedDistrict(district);
    setAppliedDistrict(district);
    setPage(0);
  }, [
    searchParams.search,
    searchParams.city,
    searchParams.state,
    searchParams.district,
  ]);

  // Pass district as city param when district is selected (district = city in most cases)
  const cityParam = appliedDistrict || appliedSearch || null;

  const { data: hospitals, isLoading } = useListHospitals(
    page,
    PAGE_SIZE,
    cityParam,
    appliedState || null,
    null,
    typeFilter !== "all" ? typeFilter : null,
  );

  // Apply client-side district filter on top of backend results
  const baseHospitals =
    hospitals && hospitals.length > 0 ? hospitals : SAMPLE_HOSPITALS;

  let displayHospitals = appliedDistrict
    ? baseHospitals.filter((h) => {
        const districtField = (h as { district?: string }).district ?? "";
        return (
          h.city.toLowerCase() === appliedDistrict.toLowerCase() ||
          districtField.toLowerCase() === appliedDistrict.toLowerCase()
        );
      })
    : baseHospitals;

  // Apply type filter client-side if backend doesn't support it yet
  if (typeFilter !== "all") {
    displayHospitals = displayHospitals.filter(
      (h) => !h.hospitalType || h.hospitalType === typeFilter,
    );
  }

  const handleSearch = () => {
    setAppliedSearch(searchText);
    setAppliedState(selectedState);
    setAppliedDistrict(selectedDistrict);
    setPage(0);
    const params: HospitalsSearch = {};
    if (searchText) params.search = searchText;
    if (selectedState) params.state = selectedState;
    if (selectedDistrict) params.district = selectedDistrict;
    void navigate({ to: "/hospitals", search: params });
  };

  const handleStateChange = (value: string) => {
    const state = value === "all" ? "" : value;
    setSelectedState(state);
    // Clear district when state changes to "All States"
    if (value === "all") {
      setSelectedDistrict("");
    }
  };

  const handleDistrictChange = (value: string) => {
    setSelectedDistrict(value === "all" ? "" : value);
  };

  const handleClear = () => {
    setSearchText("");
    setSelectedState("");
    setSelectedDistrict("");
    setAppliedSearch("");
    setAppliedState("");
    setAppliedDistrict("");
    setPage(0);
    void navigate({ to: "/hospitals", search: {} });
  };

  const handleNearMe = async () => {
    setNearMeLoading(true);
    try {
      const city = await detectNearbyCity();
      setSearchText(city);
      setAppliedSearch(city);
      setAppliedState(selectedState);
      setAppliedDistrict(selectedDistrict);
      setPage(0);
      const params: HospitalsSearch = { search: city };
      if (selectedState) params.state = selectedState;
      if (selectedDistrict) params.district = selectedDistrict;
      void navigate({ to: "/hospitals", search: params });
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

  const hasFilters = appliedSearch || appliedState || appliedDistrict;

  return (
    <main className="container mx-auto px-4 md:px-6 py-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="font-display font-bold text-3xl md:text-4xl text-foreground">
          Find Hospitals
        </h1>
        <p className="text-muted-foreground text-sm mt-2">
          Discover top hospitals across India for your health checkup
        </p>
      </div>

      {/* Type filter tabs */}
      <Tabs
        value={typeFilter}
        onValueChange={(v) => {
          setTypeFilter(v as "all" | "private" | "government");
          setPage(0);
        }}
        className="mb-5"
      >
        <TabsList className="h-10" data-ocid="hospitals.type_tab">
          <TabsTrigger value="all" data-ocid="hospitals.type_tab">
            All Hospitals
          </TabsTrigger>
          <TabsTrigger value="private" data-ocid="hospitals.type_tab">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" />
              Private
            </span>
          </TabsTrigger>
          <TabsTrigger value="government" data-ocid="hospitals.type_tab">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 shrink-0" />
              Government
            </span>
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row flex-wrap gap-3 mb-8 p-4 bg-card rounded-xl border border-border shadow-sm">
        {/* Text search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search by city or hospital name..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
            data-ocid="hospitals.search_input"
            className="pl-9"
          />
        </div>

        {/* District filter */}
        <Select
          value={selectedDistrict || "all"}
          onValueChange={handleDistrictChange}
        >
          <SelectTrigger
            className="w-full sm:w-52"
            data-ocid="hospitals.district_select"
          >
            <SelectValue placeholder="All Districts" />
          </SelectTrigger>
          <SelectContent className="max-h-72">
            <SelectItem value="all">All Districts</SelectItem>
            {INDIAN_DISTRICTS.map((district) => (
              <SelectItem key={district} value={district}>
                {district}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* State filter */}
        <Select
          value={selectedState || "all"}
          onValueChange={handleStateChange}
        >
          <SelectTrigger
            className="w-full sm:w-52"
            data-ocid="hospitals.city_select"
          >
            <SelectValue placeholder="All States" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All States</SelectItem>
            {INDIAN_STATES.map((state) => (
              <SelectItem key={state} value={state}>
                {state}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={handleNearMe}
            disabled={nearMeLoading}
            data-ocid="hospitals.near_me_button"
            className="shrink-0 flex items-center gap-1.5"
          >
            {nearMeLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <LocateFixed className="h-4 w-4" />
            )}
            Near Me
          </Button>
          <Button
            onClick={handleSearch}
            data-ocid="hospitals.search_button"
            className="gradient-card-teal text-white border-0 hover:opacity-90 flex-1 sm:flex-none font-medium"
          >
            Search
          </Button>
          {hasFilters && (
            <Button
              variant="outline"
              onClick={handleClear}
              data-ocid="hospitals.clear_button"
              className="shrink-0"
            >
              Clear
            </Button>
          )}
        </div>
      </div>

      {/* Results Header */}
      {hasFilters && (
        <div className="mb-4 text-sm text-muted-foreground">
          {isLoading
            ? "Searching..."
            : `Found ${displayHospitals.length} hospital${displayHospitals.length !== 1 ? "s" : ""}${
                appliedSearch ? ` for "${appliedSearch}"` : ""
              }${appliedDistrict ? ` in ${appliedDistrict} district` : ""}${
                appliedState ? ` in ${appliedState}` : ""
              }`}
        </div>
      )}

      {/* Hospital Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: stable skeleton placeholders
            <Skeleton key={i} className="h-56 rounded-xl" />
          ))}
        </div>
      ) : displayHospitals.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="hospitals.empty_state"
        >
          <div className="w-16 h-16 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <Building2 className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-2">
            No Hospitals Found
          </h3>
          <p className="text-muted-foreground text-sm max-w-sm">
            We couldn't find hospitals matching your search. Try a different
            city, district, or state.
          </p>
          <Button
            variant="outline"
            onClick={handleClear}
            className="mt-6 border-primary text-primary hover:bg-primary hover:text-white"
          >
            Clear Filters
          </Button>
        </div>
      ) : (
        <motion.div
          key={`${appliedSearch}-${appliedDistrict}-${appliedState}-${page}`}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {displayHospitals.map((hospital, i) => (
            <motion.div key={hospital.id.toString()} variants={itemVariants}>
              <HospitalCard
                hospital={hospital}
                ocid={`hospitals.hospital_card.${i + 1}`}
              />
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Pagination */}
      {!isLoading && displayHospitals.length >= PAGE_SIZE && (
        <div className="mt-10">
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  onClick={() => setPage((p) => Math.max(0, p - 1))}
                  data-ocid="hospitals.pagination_prev"
                  className={
                    page === 0
                      ? "pointer-events-none opacity-40"
                      : "cursor-pointer hover:bg-secondary"
                  }
                />
              </PaginationItem>
              <PaginationItem>
                <span className="px-4 py-2 text-sm text-muted-foreground">
                  Page {page + 1}
                </span>
              </PaginationItem>
              <PaginationItem>
                <PaginationNext
                  onClick={() => setPage((p) => p + 1)}
                  data-ocid="hospitals.pagination_next"
                  className="cursor-pointer hover:bg-secondary"
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        </div>
      )}
    </main>
  );
}
