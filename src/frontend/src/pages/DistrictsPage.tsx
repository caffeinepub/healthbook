import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useNavigate } from "@tanstack/react-router";
import { ChevronDown, ChevronUp, MapPin, Search } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import {
  INDIAN_DISTRICTS,
  INDIAN_STATES,
  SAMPLE_HOSPITALS,
} from "../data/sampleData";

// Map each state to its districts
const STATE_DISTRICTS: Record<string, string[]> = {
  "Andhra Pradesh": [
    "Visakhapatnam",
    "Vijayawada",
    "Guntur",
    "Nellore",
    "Kurnool",
    "Tirupati",
    "Rajahmundry",
    "Kakinada",
    "Eluru",
    "Ongole",
  ],
  Assam: [
    "Guwahati",
    "Dibrugarh",
    "Silchar",
    "Jorhat",
    "Nagaon",
    "Tinsukia",
    "Tezpur",
    "Dhubri",
    "Goalpara",
    "Cachar",
  ],
  Bihar: [
    "Patna",
    "Gaya",
    "Muzaffarpur",
    "Bhagalpur",
    "Darbhanga",
    "Purnia",
    "Arrah",
    "Begusarai",
    "Katihar",
    "Munger",
    "Chhapra",
    "Buxar",
    "Siwan",
    "Motihari",
    "Sitamarhi",
  ],
  Chhattisgarh: [
    "Raipur",
    "Bilaspur",
    "Durg",
    "Bhilai",
    "Rajnandgaon",
    "Ambikapur",
    "Jagdalpur",
    "Korba",
    "Raigarh",
    "Champa",
  ],
  Delhi: [
    "Central Delhi",
    "South Delhi",
    "North Delhi",
    "East Delhi",
    "West Delhi",
    "New Delhi",
    "Dwarka",
    "Rohini",
    "North West Delhi",
    "South West Delhi",
    "North East Delhi",
    "Shahdara",
  ],
  Goa: ["North Goa", "South Goa", "Panaji", "Margao", "Vasco da Gama"],
  Gujarat: [
    "Ahmedabad",
    "Surat",
    "Vadodara",
    "Rajkot",
    "Bhavnagar",
    "Jamnagar",
    "Gandhinagar",
    "Junagadh",
    "Anand",
    "Mehsana",
    "Surendranagar",
    "Amreli",
    "Navsari",
    "Valsad",
    "Patan",
    "Kutch",
    "Bharuch",
  ],
  Haryana: [
    "Gurugram",
    "Faridabad",
    "Panipat",
    "Ambala",
    "Yamunanagar",
    "Rohtak",
    "Hisar",
    "Karnal",
    "Sonipat",
    "Panchkula",
  ],
  "Himachal Pradesh": [
    "Shimla",
    "Dharamshala",
    "Mandi",
    "Solan",
    "Kullu",
    "Hamirpur",
    "Una",
    "Bilaspur",
    "Nahan",
    "Palampur",
  ],
  Jharkhand: [
    "Ranchi",
    "Jamshedpur",
    "Dhanbad",
    "Bokaro",
    "Hazaribagh",
    "Deoghar",
    "Giridih",
    "Phusro",
    "Ramgarh",
    "Dumka",
  ],
  Karnataka: [
    "Bengaluru",
    "Mysuru",
    "Hubballi",
    "Mangaluru",
    "Belagavi",
    "Davangere",
    "Ballari",
    "Tumakuru",
    "Shivamogga",
    "Raichur",
    "Vijayapura",
    "Hassan",
    "Udupi",
    "Dharwad",
    "Kolar",
  ],
  Kerala: [
    "Thiruvananthapuram",
    "Kozhikode",
    "Thrissur",
    "Kollam",
    "Kochi",
    "Palakkad",
    "Alappuzha",
    "Kannur",
    "Malappuram",
    "Kottayam",
    "Pathanamthitta",
    "Idukki",
  ],
  "Madhya Pradesh": [
    "Bhopal",
    "Indore",
    "Jabalpur",
    "Gwalior",
    "Ujjain",
    "Sagar",
    "Dewas",
    "Satna",
    "Ratlam",
    "Rewa",
    "Murwara",
    "Singrauli",
    "Burhanpur",
    "Khandwa",
    "Bhind",
    "Chhindwara",
    "Vidisha",
  ],
  Maharashtra: [
    "Mumbai",
    "Mumbai Suburban",
    "Pune",
    "Nashik",
    "Nagpur",
    "Thane",
    "Aurangabad",
    "Solapur",
    "Kolhapur",
    "Amravati",
    "Nanded",
    "Sangli",
    "Satara",
    "Ratnagiri",
    "Jalgaon",
    "Akola",
    "Latur",
    "Chandrapur",
    "Parbhani",
    "Osmanabad",
    "Beed",
    "Hingoli",
    "Buldhana",
    "Washim",
    "Yavatmal",
    "Wardha",
    "Gondia",
    "Gadchiroli",
    "Bhandara",
  ],
  Manipur: ["Imphal", "Thoubal", "Bishnupur", "Churachandpur", "Senapati"],
  Meghalaya: ["Shillong", "Tura", "Jowai", "Nongstoin", "Williamnagar"],
  Nagaland: ["Kohima", "Dimapur", "Mokokchung", "Tuensang", "Wokha"],
  Odisha: [
    "Bhubaneswar",
    "Cuttack",
    "Rourkela",
    "Brahmapur",
    "Sambalpur",
    "Puri",
    "Balasore",
    "Baripada",
    "Bhadrak",
    "Jeypore",
  ],
  Punjab: [
    "Chandigarh",
    "Amritsar",
    "Ludhiana",
    "Jalandhar",
    "Patiala",
    "Bathinda",
    "Pathankot",
    "Hoshiarpur",
    "Mohali",
    "Gurdaspur",
  ],
  Rajasthan: [
    "Jaipur",
    "Jodhpur",
    "Kota",
    "Ajmer",
    "Bikaner",
    "Udaipur",
    "Bhilwara",
    "Alwar",
    "Sri Ganganagar",
    "Sikar",
    "Bharatpur",
    "Chittorgarh",
    "Dungarpur",
    "Sawai Madhopur",
    "Tonk",
  ],
  "Tamil Nadu": [
    "Chennai",
    "Coimbatore",
    "Madurai",
    "Salem",
    "Tiruchirappalli",
    "Tirunelveli",
    "Vellore",
    "Erode",
    "Thoothukudi",
    "Thanjavur",
    "Kancheepuram",
    "Tirupur",
    "Namakkal",
    "Villupuram",
    "Cuddalore",
    "Kanyakumari",
    "Dharmapuri",
    "Krishnagiri",
    "Dindigul",
    "Ramanathapuram",
  ],
  Telangana: [
    "Hyderabad",
    "Warangal",
    "Nizamabad",
    "Karimnagar",
    "Khammam",
    "Ramagundam",
    "Mahbubnagar",
    "Nalgonda",
    "Sangareddy",
    "Siddipet",
  ],
  "Uttar Pradesh": [
    "Lucknow",
    "Kanpur",
    "Varanasi",
    "Agra",
    "Meerut",
    "Allahabad",
    "Bareilly",
    "Aligarh",
    "Moradabad",
    "Saharanpur",
    "Gorakhpur",
    "Noida",
    "Ghaziabad",
    "Firozabad",
    "Jhansi",
    "Mathura",
    "Muzaffarnagar",
    "Sultanpur",
    "Faizabad",
    "Azamgarh",
  ],
  Uttarakhand: [
    "Dehradun",
    "Haridwar",
    "Roorkee",
    "Haldwani",
    "Rishikesh",
    "Kashipur",
    "Rudrapur",
    "Nainital",
    "Almora",
    "Pithoragarh",
  ],
  "West Bengal": [
    "Kolkata",
    "Howrah",
    "Asansol",
    "Siliguri",
    "Durgapur",
    "Bardhaman",
    "Malda",
    "Kharagpur",
    "Haldia",
    "Jalpaiguri",
    "Cooch Behar",
    "Midnapore",
  ],
};

// Count hospitals per district
const hospitalCountByDistrict: Record<string, number> = {};
for (const h of SAMPLE_HOSPITALS) {
  const key = h.district?.toLowerCase();
  if (key) {
    const matchKey = Object.keys(hospitalCountByDistrict).find(
      (k) => k.toLowerCase() === key,
    );
    if (matchKey) {
      hospitalCountByDistrict[matchKey]++;
    } else {
      hospitalCountByDistrict[h.district] =
        (hospitalCountByDistrict[h.district] || 0) + 1;
    }
  }
}

const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.04 } },
};
const itemVariants = {
  hidden: { opacity: 0, y: 12 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function DistrictsPage() {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedStates, setExpandedStates] = useState<Set<string>>(new Set());

  const toggleState = (state: string) => {
    setExpandedStates((prev) => {
      const next = new Set(prev);
      if (next.has(state)) {
        next.delete(state);
      } else {
        next.add(state);
      }
      return next;
    });
  };

  const filteredStates = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return INDIAN_STATES;
    return INDIAN_STATES.filter(
      (state) =>
        state.toLowerCase().includes(q) ||
        (STATE_DISTRICTS[state] ?? []).some((d) => d.toLowerCase().includes(q)),
    );
  }, [searchQuery]);

  // Auto-expand states that match district search
  const autoExpand = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return new Set<string>();
    const set = new Set<string>();
    for (const state of INDIAN_STATES) {
      if (
        (STATE_DISTRICTS[state] ?? []).some((d) => d.toLowerCase().includes(q))
      ) {
        set.add(state);
      }
    }
    return set;
  }, [searchQuery]);

  const isExpanded = (state: string) =>
    expandedStates.has(state) || autoExpand.has(state);

  const handleDistrictClick = (state: string, district: string) => {
    void navigate({
      to: "/districts/$state/$district",
      params: { state, district },
    });
  };

  // Get total district count
  const totalDistricts = INDIAN_DISTRICTS.length;

  return (
    <main className="container mx-auto px-4 md:px-6 py-8">
      {/* Page Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45 }}
        className="mb-8"
      >
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
          <MapPin className="h-4 w-4 text-primary" />
          <span>All India Coverage</span>
        </div>
        <h1 className="font-display font-bold text-3xl md:text-4xl text-foreground leading-tight">
          Browse Hospitals by District
        </h1>
        <p className="text-muted-foreground text-sm mt-2 max-w-xl">
          Select your district to find nearby hospitals and book appointments —
          covering{" "}
          <span className="text-primary font-semibold">{totalDistricts}+</span>{" "}
          districts across{" "}
          <span className="text-primary font-semibold">
            {INDIAN_STATES.length}
          </span>{" "}
          states.
        </p>
      </motion.div>

      {/* Search */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.1 }}
        className="relative max-w-xl mb-8"
      >
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search state or district name..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          data-ocid="districts.search_input"
          className="pl-9 bg-card border-border focus-visible:ring-primary/30"
        />
      </motion.div>

      {/* States Grid */}
      {filteredStates.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-20 text-center"
          data-ocid="districts.empty_state"
        >
          <div className="w-14 h-14 rounded-2xl bg-secondary flex items-center justify-center mb-4">
            <MapPin className="h-6 w-6 text-muted-foreground" />
          </div>
          <h3 className="font-display font-semibold text-lg text-foreground mb-1">
            No matches found
          </h3>
          <p className="text-muted-foreground text-sm">
            Try searching for a different state or district name.
          </p>
        </div>
      ) : (
        <motion.div
          key={searchQuery}
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4"
        >
          {filteredStates.map((state, stateIdx) => {
            const districts = STATE_DISTRICTS[state] ?? [];
            const q = searchQuery.trim().toLowerCase();
            const filteredDistricts = q
              ? districts.filter(
                  (d) =>
                    d.toLowerCase().includes(q) ||
                    state.toLowerCase().includes(q),
                )
              : districts;
            const expanded = isExpanded(state);

            return (
              <motion.div
                key={state}
                variants={itemVariants}
                className="rounded-xl border border-border bg-card shadow-sm overflow-hidden"
                data-ocid={`districts.state_panel.${stateIdx + 1}`}
              >
                {/* State header — click to expand */}
                <button
                  type="button"
                  onClick={() => toggleState(state)}
                  className="w-full flex items-center justify-between px-4 py-3.5 hover:bg-secondary/40 transition-colors text-left group"
                  aria-expanded={expanded}
                >
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-md gradient-card-teal flex items-center justify-center shrink-0">
                      <MapPin className="h-3.5 w-3.5 text-white" />
                    </div>
                    <div>
                      <span className="font-display font-semibold text-sm text-foreground">
                        {state}
                      </span>
                      <span className="text-xs text-muted-foreground ml-2">
                        {filteredDistricts.length} district
                        {filteredDistricts.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                  <span className="text-muted-foreground group-hover:text-primary transition-colors ml-2 shrink-0">
                    {expanded ? (
                      <ChevronUp className="h-4 w-4" />
                    ) : (
                      <ChevronDown className="h-4 w-4" />
                    )}
                  </span>
                </button>

                {/* Districts */}
                <AnimatePresence initial={false}>
                  {expanded && (
                    <motion.div
                      key="districts"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.22, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="px-4 pb-4 pt-1 flex flex-wrap gap-2 border-t border-border/50">
                        {filteredDistricts.map((district, dIdx) => {
                          const count = hospitalCountByDistrict[district] ?? 0;
                          return (
                            <button
                              key={district}
                              type="button"
                              onClick={() =>
                                handleDistrictClick(state, district)
                              }
                              data-ocid={`districts.district_link.${stateIdx * 100 + dIdx + 1}`}
                              className="group inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-border bg-background hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all duration-150"
                            >
                              <span>{district}</span>
                              {count > 0 && (
                                <Badge
                                  variant="secondary"
                                  className="text-[10px] py-0 px-1.5 h-4 min-w-0 group-hover:bg-primary-foreground/20 group-hover:text-primary-foreground transition-colors"
                                >
                                  {count}
                                </Badge>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </main>
  );
}
