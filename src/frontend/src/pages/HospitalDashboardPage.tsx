import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Edit2,
  Eye,
  Home,
  IndianRupee,
  KeyRound,
  Loader2,
  LogOut,
  Mail,
  MapPin,
  MessageSquare,
  Phone,
  PlusCircle,
  ShieldCheck,
  TrendingUp,
  User,
} from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import type { Booking } from "../backend.d";
import { INDIAN_STATES, SAMPLE_HOSPITALS } from "../data/sampleData";
import {
  useGetHospital,
  useGetHospitalBookings,
  useHospitalAdminLogin,
  useRegisterHospitalAdmin,
  useUpdateHospitalByAdmin,
} from "../hooks/useQueries";

const SESSION_KEY = "hospitalAdminSession";

interface AdminSession {
  username: string;
  password: string;
  hospitalId: bigint;
}

function saveSession(session: AdminSession) {
  localStorage.setItem(
    SESSION_KEY,
    JSON.stringify({
      username: session.username,
      password: session.password,
      hospitalId: session.hospitalId.toString(),
    }),
  );
}

function loadSession(): AdminSession | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as {
      username: string;
      password: string;
      hospitalId: string;
    };
    return {
      username: parsed.username,
      password: parsed.password,
      hospitalId: BigInt(parsed.hospitalId),
    };
  } catch {
    return null;
  }
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function getStatusConfig(status: string) {
  switch (status.toLowerCase()) {
    case "confirmed":
      return {
        className: "bg-emerald-100 text-emerald-700 border-emerald-200",
      };
    case "cancelled":
      return { className: "bg-red-100 text-red-700 border-red-200" };
    case "completed":
      return { className: "bg-blue-100 text-blue-700 border-blue-200" };
    default:
      return { className: "bg-gray-100 text-gray-700 border-gray-200" };
  }
}

// ── Appointment Detail Dialog ─────────────────────────────────────────────────
interface AppointmentDetailDialogProps {
  booking: Booking | null;
  hospitalName: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function AppointmentDetailDialog({
  booking,
  hospitalName,
  open,
  onOpenChange,
}: AppointmentDetailDialogProps) {
  if (!booking) return null;
  const statusConf = getStatusConfig(booking.status);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg" data-ocid="hospital_dashboard.dialog">
        <DialogHeader>
          <DialogTitle className="font-display text-lg flex items-center gap-2">
            <Eye className="h-5 w-5 text-primary" />
            Appointment Form
          </DialogTitle>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Badge
            className={`text-xs border capitalize px-3 py-1 ${statusConf.className}`}
          >
            {booking.status}
          </Badge>
          <span className="text-xs text-muted-foreground font-mono">
            Booking #{booking.id.toString()}
          </span>
        </div>

        <Separator />

        <div className="space-y-1">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Hospital
          </p>
          <div className="flex items-start gap-2">
            <Building2 className="h-4 w-4 text-primary mt-0.5 shrink-0" />
            <p className="text-sm font-semibold text-foreground">
              {hospitalName}
            </p>
          </div>
        </div>

        <Separator />

        <div className="space-y-3">
          <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
            Patient Details
          </p>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <User className="h-3 w-3" /> Patient Name
              </Label>
              <div className="bg-secondary/50 rounded-lg px-3 py-2 text-sm font-medium text-foreground">
                {booking.patientName}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Phone className="h-3 w-3" /> Mobile Number
              </Label>
              <div className="bg-secondary/50 rounded-lg px-3 py-2 text-sm font-medium text-foreground">
                +91 {booking.patientPhone}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <CalendarDays className="h-3 w-3" /> Appointment Date
              </Label>
              <div className="bg-secondary/50 rounded-lg px-3 py-2 text-sm font-medium text-foreground">
                {booking.date}
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Clock className="h-3 w-3" /> Time Slot
              </Label>
              <div className="bg-secondary/50 rounded-lg px-3 py-2 text-sm font-medium text-foreground">
                {booking.timeSlot}
              </div>
            </div>
          </div>

          {booking.patientAddress && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <Home className="h-3 w-3" /> Patient Address
              </Label>
              <div className="bg-secondary/50 rounded-lg px-3 py-2 text-sm text-foreground">
                {booking.patientAddress}
              </div>
            </div>
          )}

          {booking.reasonForVisit && (
            <div className="space-y-1">
              <Label className="text-xs text-muted-foreground flex items-center gap-1">
                <MessageSquare className="h-3 w-3" /> Reason for Visit
              </Label>
              <div className="bg-secondary/50 rounded-lg px-3 py-2 text-sm text-foreground">
                {booking.reasonForVisit}
              </div>
            </div>
          )}

          <div className="space-y-1">
            <Label className="text-xs text-muted-foreground flex items-center gap-1">
              <IndianRupee className="h-3 w-3" /> OP Consultation Fee
            </Label>
            <div className="bg-primary/10 border border-primary/20 rounded-lg px-3 py-2">
              <span className="font-display font-bold text-lg text-primary">
                ₹{Number(booking.opFee).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        <Button
          variant="outline"
          onClick={() => onOpenChange(false)}
          className="w-full mt-2"
          data-ocid="hospital_dashboard.close_button"
        >
          Close
        </Button>
      </DialogContent>
    </Dialog>
  );
}

// ── Edit Hospital Dialog ──────────────────────────────────────────────────────
interface EditHospitalDialogProps {
  session: AdminSession;
  hospitalId: bigint;
  initialName: string;
  initialAddress: string;
  initialPhone: string;
  initialOpFee: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

function EditHospitalDialog({
  session,
  hospitalId,
  initialName,
  initialAddress,
  initialPhone,
  initialOpFee,
  open,
  onOpenChange,
  onSuccess,
}: EditHospitalDialogProps) {
  const [name, setName] = useState(initialName);
  const [address, setAddress] = useState(initialAddress);
  const [phone, setPhone] = useState(initialPhone);
  const [opFee, setOpFee] = useState(initialOpFee.toString());

  const updateHospital = useUpdateHospitalByAdmin();

  const handleSave = async () => {
    const fee = Number(opFee);
    if (!name.trim()) {
      toast.error("Name is required");
      return;
    }
    if (!address.trim()) {
      toast.error("Address is required");
      return;
    }
    if (!phone.trim()) {
      toast.error("Phone is required");
      return;
    }
    if (Number.isNaN(fee) || fee < 0) {
      toast.error("Enter a valid OP fee");
      return;
    }

    try {
      await updateHospital.mutateAsync({
        username: session.username,
        password: session.password,
        hospitalId,
        name: name.trim(),
        address: address.trim(),
        phone: phone.trim(),
        opFee: BigInt(Math.round(fee)),
      });
      toast.success("Hospital updated successfully");
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error("Failed to update hospital. Please try again.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="max-w-lg"
        data-ocid="hospital_dashboard.edit_dialog"
      >
        <DialogHeader>
          <DialogTitle className="font-display text-lg">
            Edit Hospital Details
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-4 mt-2">
          <div className="space-y-2">
            <Label htmlFor="edit-name" className="text-sm font-medium">
              Hospital Name <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              data-ocid="hospital_dashboard.input"
              placeholder="Hospital name"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-address" className="text-sm font-medium">
              Address <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              data-ocid="hospital_dashboard.input"
              placeholder="Full address"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-phone" className="text-sm font-medium">
              Phone <span className="text-destructive">*</span>
            </Label>
            <Input
              id="edit-phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              data-ocid="hospital_dashboard.input"
              placeholder="Phone number"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="edit-fee" className="text-sm font-medium">
              OP Consultation Fee (₹){" "}
              <span className="text-destructive">*</span>
            </Label>
            <div className="flex items-center gap-2">
              <span className="text-muted-foreground font-medium">₹</span>
              <Input
                id="edit-fee"
                type="number"
                min={0}
                value={opFee}
                onChange={(e) => setOpFee(e.target.value)}
                data-ocid="hospital_dashboard.input"
                placeholder="e.g. 500"
              />
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
              data-ocid="hospital_dashboard.cancel_button"
            >
              Cancel
            </Button>
            <Button
              onClick={() => void handleSave()}
              disabled={updateHospital.isPending}
              className="flex-1 gradient-card-teal text-white border-0 hover:opacity-90"
              data-ocid="hospital_dashboard.save_button"
            >
              {updateHospital.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Register Form ──────────────────────────────────────────────────────────────
interface RegisterFormProps {
  onRegistered: () => void;
}

function RegisterForm({ onRegistered }: RegisterFormProps) {
  const [hospitalName, setHospitalName] = useState("");
  const [city, setCity] = useState("");
  const [state, setState] = useState("");
  const [district, setDistrict] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [opFee, setOpFee] = useState("");
  const [hospitalType, setHospitalType] = useState("private");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [email, setEmail] = useState("");

  const register = useRegisterHospitalAdmin();

  const handleSubmit = async () => {
    if (!hospitalName.trim()) {
      toast.error("Hospital name is required");
      return;
    }
    if (!city.trim()) {
      toast.error("City is required");
      return;
    }
    if (!state) {
      toast.error("State is required");
      return;
    }
    if (!district.trim()) {
      toast.error("District is required");
      return;
    }
    if (!address.trim()) {
      toast.error("Address is required");
      return;
    }
    if (!phone.trim()) {
      toast.error("Phone is required");
      return;
    }
    const fee = Number(opFee);
    if (!opFee || Number.isNaN(fee) || fee < 0) {
      toast.error("Enter a valid OP fee");
      return;
    }
    if (!username.trim()) {
      toast.error("Username is required");
      return;
    }
    if (username.length < 4) {
      toast.error("Username must be at least 4 characters");
      return;
    }
    if (!password) {
      toast.error("Password is required");
      return;
    }
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    if (!email.trim() || !email.includes("@")) {
      toast.error("Enter a valid email");
      return;
    }

    try {
      await register.mutateAsync({
        username: username.trim(),
        password,
        hospitalName: hospitalName.trim(),
        city: city.trim(),
        state,
        district: district.trim(),
        address: address.trim(),
        phone: phone.trim(),
        opFee: BigInt(Math.round(fee)),
        hospitalType,
        email: email.trim(),
      });
      toast.success("Hospital registered successfully! Please log in.");
      onRegistered();
    } catch {
      toast.error("Registration failed. Username may already be taken.");
    }
  };

  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">
        Register your hospital on HealthBook. Patients can find and book
        appointments at your hospital.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Hospital Name */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="reg-name" className="text-sm font-medium">
            Hospital Name <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-name"
            placeholder="e.g. City Care Hospital"
            value={hospitalName}
            onChange={(e) => setHospitalName(e.target.value)}
            data-ocid="hospital_dashboard.input"
          />
        </div>

        {/* City */}
        <div className="space-y-2">
          <Label htmlFor="reg-city" className="text-sm font-medium">
            City <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-city"
            placeholder="e.g. Mumbai"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            data-ocid="hospital_dashboard.input"
          />
        </div>

        {/* State */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">
            State <span className="text-destructive">*</span>
          </Label>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger data-ocid="hospital_dashboard.select">
              <SelectValue placeholder="Select state" />
            </SelectTrigger>
            <SelectContent className="max-h-72">
              {INDIAN_STATES.map((s) => (
                <SelectItem key={s} value={s}>
                  {s}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* District */}
        <div className="space-y-2">
          <Label htmlFor="reg-district" className="text-sm font-medium">
            District <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-district"
            placeholder="e.g. Pune"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            data-ocid="hospital_dashboard.input"
          />
        </div>

        {/* Phone */}
        <div className="space-y-2">
          <Label htmlFor="reg-phone" className="text-sm font-medium">
            Phone <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-phone"
            placeholder="+91-XX-XXXXXXXX"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            data-ocid="hospital_dashboard.input"
          />
        </div>

        {/* Address */}
        <div className="space-y-2 md:col-span-2">
          <Label htmlFor="reg-address" className="text-sm font-medium">
            Full Address <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-address"
            placeholder="Street, Area, City - PIN"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            data-ocid="hospital_dashboard.input"
          />
        </div>

        {/* OP Fee */}
        <div className="space-y-2">
          <Label htmlFor="reg-fee" className="text-sm font-medium">
            OP Consultation Fee (₹) <span className="text-destructive">*</span>
          </Label>
          <div className="flex items-center gap-2">
            <span className="text-muted-foreground font-medium">₹</span>
            <Input
              id="reg-fee"
              type="number"
              min={0}
              placeholder="e.g. 500"
              value={opFee}
              onChange={(e) => setOpFee(e.target.value)}
              data-ocid="hospital_dashboard.input"
            />
          </div>
        </div>

        {/* Hospital Type */}
        <div className="space-y-2">
          <Label className="text-sm font-medium">
            Hospital Type <span className="text-destructive">*</span>
          </Label>
          <RadioGroup
            value={hospitalType}
            onValueChange={setHospitalType}
            className="flex gap-5 pt-1"
            data-ocid="hospital_dashboard.radio"
          >
            <div className="flex items-center gap-2">
              <RadioGroupItem value="private" id="type-private" />
              <Label
                htmlFor="type-private"
                className="text-sm font-normal cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-500" />
                  Private
                </span>
              </Label>
            </div>
            <div className="flex items-center gap-2">
              <RadioGroupItem value="government" id="type-govt" />
              <Label
                htmlFor="type-govt"
                className="text-sm font-normal cursor-pointer"
              >
                <span className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-green-500" />
                  Government
                </span>
              </Label>
            </div>
          </RadioGroup>
        </div>
      </div>

      <Separator />

      <p className="text-sm font-medium text-foreground">
        Admin Account Credentials
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Username */}
        <div className="space-y-2">
          <Label htmlFor="reg-username" className="text-sm font-medium">
            Admin Username <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-username"
            placeholder="Min 4 characters"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            data-ocid="hospital_dashboard.input"
            autoComplete="username"
          />
        </div>

        {/* Email */}
        <div className="space-y-2">
          <Label htmlFor="reg-email" className="text-sm font-medium">
            Email <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-email"
            type="email"
            placeholder="admin@hospital.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            data-ocid="hospital_dashboard.input"
            autoComplete="email"
          />
        </div>

        {/* Password */}
        <div className="space-y-2">
          <Label htmlFor="reg-password" className="text-sm font-medium">
            Password <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-password"
            type="password"
            placeholder="Min 6 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            data-ocid="hospital_dashboard.input"
            autoComplete="new-password"
          />
        </div>

        {/* Confirm Password */}
        <div className="space-y-2">
          <Label htmlFor="reg-confirm" className="text-sm font-medium">
            Confirm Password <span className="text-destructive">*</span>
          </Label>
          <Input
            id="reg-confirm"
            type="password"
            placeholder="Repeat password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            data-ocid="hospital_dashboard.input"
            autoComplete="new-password"
          />
        </div>
      </div>

      <Button
        onClick={() => void handleSubmit()}
        disabled={register.isPending}
        className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-medium h-11"
        data-ocid="hospital_dashboard.submit_button"
      >
        {register.isPending ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Registering...
          </>
        ) : (
          <>
            <PlusCircle className="mr-2 h-4 w-4" />
            Register Hospital
          </>
        )}
      </Button>
    </div>
  );
}

// ── Hospital Admin Dashboard (after login) ────────────────────────────────────
interface AdminDashboardProps {
  session: AdminSession;
  onLogout: () => void;
}

function AdminDashboard({ session, onLogout }: AdminDashboardProps) {
  const { data: hospital, refetch: refetchHospital } = useGetHospital(
    session.hospitalId,
  );
  const {
    data: bookings,
    isLoading: bookingsLoading,
    refetch: refetchBookings,
  } = useGetHospitalBookings(
    session.username,
    session.password,
    session.hospitalId,
  );

  const [viewBooking, setViewBooking] = useState<Booking | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");

  // Fallback hospital data from sample data
  const fallbackHospital = SAMPLE_HOSPITALS.find(
    (h) => h.id === session.hospitalId,
  );
  const displayHospital = hospital ?? fallbackHospital;

  const sortedBookings = bookings
    ? [...bookings].sort((a, b) => Number(b.createdAt) - Number(a.createdAt))
    : [];

  const filteredBookings =
    statusFilter === "all"
      ? sortedBookings
      : sortedBookings.filter((b) => b.status === statusFilter);

  const totalRevenue = sortedBookings
    .filter((b) => b.status === "confirmed")
    .reduce((sum, b) => sum + Number(b.opFee), 0);

  const confirmedCount = sortedBookings.filter(
    (b) => b.status === "confirmed",
  ).length;
  const cancelledCount = sortedBookings.filter(
    (b) => b.status === "cancelled",
  ).length;
  const todayStr = new Date().toISOString().split("T")[0];
  const todayCount = sortedBookings.filter((b) => b.date === todayStr).length;

  const hospitalName =
    displayHospital?.name ?? `Hospital #${session.hospitalId.toString()}`;

  return (
    <div>
      {/* Header */}
      <div className="mb-6 flex items-start justify-between flex-wrap gap-3">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="h-5 w-5 text-primary" />
            <span className="text-xs font-medium text-primary uppercase tracking-wide">
              Hospital Admin
            </span>
          </div>
          <h2 className="font-display font-bold text-2xl text-foreground">
            {hospitalName}
          </h2>
          {displayHospital && (
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground mt-1">
              <MapPin className="h-3 w-3 text-primary shrink-0" />
              {displayHospital.city}, {displayHospital.state}
            </div>
          )}
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setEditOpen(true)}
            data-ocid="hospital_dashboard.edit_button"
            className="border-primary text-primary hover:bg-primary hover:text-white transition-colors"
          >
            <Edit2 className="h-4 w-4 mr-1.5" />
            Edit Hospital
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onLogout}
            data-ocid="hospital_dashboard.logout_button"
            className="border-destructive text-destructive hover:bg-destructive hover:text-white transition-colors"
          >
            <LogOut className="h-4 w-4 mr-1.5" />
            Logout
          </Button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        {[
          {
            label: "Total Bookings",
            value: sortedBookings.length.toString(),
            color: "text-foreground",
          },
          {
            label: "Confirmed",
            value: confirmedCount.toString(),
            color: "text-emerald-600",
          },
          {
            label: "Cancelled",
            value: cancelledCount.toString(),
            color: "text-red-500",
          },
          {
            label: "Today's Bookings",
            value: todayCount.toString(),
            color: "text-primary",
          },
        ].map((stat) => (
          <Card key={stat.label} className="border-border bg-card shadow-sm">
            <CardContent className="p-4 text-center">
              <p className={`font-display font-bold text-3xl ${stat.color}`}>
                {stat.value}
              </p>
              <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue */}
      <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl p-4 mb-6">
        <TrendingUp className="h-5 w-5 text-primary shrink-0" />
        <div>
          <p className="text-xs text-muted-foreground">
            Total Revenue (Confirmed)
          </p>
          <p className="font-display font-bold text-2xl text-primary">
            ₹{totalRevenue.toLocaleString("en-IN")}
          </p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex items-center gap-3 mb-4">
        <Label className="text-sm font-medium text-muted-foreground shrink-0">
          Filter:
        </Label>
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44" data-ocid="hospital_dashboard.select">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Statuses</SelectItem>
            <SelectItem value="confirmed">Confirmed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <p className="text-xs text-muted-foreground mb-3">
        Click any row to view the full patient appointment form.
      </p>

      {bookingsLoading ? (
        <div className="space-y-3" data-ocid="hospital_dashboard.loading_state">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-16 rounded-xl" />
          ))}
        </div>
      ) : filteredBookings.length === 0 ? (
        <div
          className="flex flex-col items-center justify-center py-16 text-center"
          data-ocid="hospital_dashboard.empty_state"
        >
          <Building2 className="h-10 w-10 text-muted-foreground mb-3" />
          <p className="font-display font-semibold text-foreground mb-1">
            No Bookings Found
          </p>
          <p className="text-muted-foreground text-sm">
            No bookings match the current filter.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border">
          <Table data-ocid="hospital_dashboard.table">
            <TableHeader>
              <TableRow className="bg-secondary/40">
                <TableHead className="font-semibold text-xs">#</TableHead>
                <TableHead className="font-semibold text-xs">Patient</TableHead>
                <TableHead className="font-semibold text-xs">Date</TableHead>
                <TableHead className="font-semibold text-xs">Time</TableHead>
                <TableHead className="font-semibold text-xs">OP Fee</TableHead>
                <TableHead className="font-semibold text-xs">Status</TableHead>
                <TableHead className="font-semibold text-xs">View</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBookings.map((booking, i) => {
                const statusConf = getStatusConfig(booking.status);
                return (
                  <TableRow
                    key={booking.id.toString()}
                    data-ocid={`hospital_dashboard.row.${i + 1}`}
                    className="hover:bg-secondary/20 transition-colors cursor-pointer"
                    onClick={() => setViewBooking(booking)}
                  >
                    <TableCell className="text-xs text-muted-foreground font-mono">
                      #{booking.id.toString()}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5">
                        <User className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                        <span className="text-sm font-medium text-foreground">
                          {booking.patientName}
                        </span>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5 text-xs text-muted-foreground">
                        <Phone className="h-3 w-3 shrink-0" />
                        {booking.patientPhone}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <CalendarDays className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {booking.date}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="h-3.5 w-3.5 shrink-0 text-primary" />
                        {booking.timeSlot}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 font-semibold text-sm text-primary">
                        <IndianRupee className="h-3.5 w-3.5 shrink-0" />
                        {Number(booking.opFee).toLocaleString("en-IN")}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge
                        className={`text-xs border capitalize ${statusConf.className}`}
                      >
                        {booking.status}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 w-7 p-0 text-primary hover:bg-primary/10"
                        data-ocid={`hospital_dashboard.view_button.${i + 1}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          setViewBooking(booking);
                        }}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      {/* Appointment Detail Dialog */}
      <AppointmentDetailDialog
        booking={viewBooking}
        hospitalName={hospitalName}
        open={!!viewBooking}
        onOpenChange={(open) => !open && setViewBooking(null)}
      />

      {/* Edit Hospital Dialog */}
      {displayHospital && (
        <EditHospitalDialog
          session={session}
          hospitalId={session.hospitalId}
          initialName={displayHospital.name}
          initialAddress={displayHospital.address}
          initialPhone={displayHospital.phone}
          initialOpFee={Number(displayHospital.opFee)}
          open={editOpen}
          onOpenChange={setEditOpen}
          onSuccess={() => {
            void refetchHospital();
            void refetchBookings();
          }}
        />
      )}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
const containerVariants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export function HospitalDashboardPage() {
  const [session, setSession] = useState<AdminSession | null>(null);
  const [authTab, setAuthTab] = useState<"login" | "register">("login");

  // Login form state
  const [usernameInput, setUsernameInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [loginError, setLoginError] = useState("");

  const adminLogin = useHospitalAdminLogin();

  // On mount, check for saved session
  useEffect(() => {
    const saved = loadSession();
    if (saved) setSession(saved);
  }, []);

  const handleLogin = async () => {
    if (!usernameInput.trim() || !passwordInput) {
      setLoginError("Please enter username and password");
      return;
    }
    setLoginError("");
    try {
      const result = await adminLogin.mutateAsync({
        username: usernameInput.trim(),
        password: passwordInput,
      });
      if (result === null || result === undefined) {
        setLoginError("Invalid username or password");
        return;
      }
      const newSession: AdminSession = {
        username: usernameInput.trim(),
        password: passwordInput,
        hospitalId: result,
      };
      saveSession(newSession);
      setSession(newSession);
      toast.success("Logged in successfully!");
    } catch {
      setLoginError("Invalid username or password");
    }
  };

  const handleLogout = () => {
    clearSession();
    setSession(null);
    setUsernameInput("");
    setPasswordInput("");
    toast.success("Logged out");
  };

  // ── Dashboard view (logged in) ─────────────────────────────────────────────
  if (session) {
    return (
      <main
        className="container mx-auto px-4 md:px-6 py-8"
        data-ocid="hospital_dashboard.page"
      >
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div variants={itemVariants}>
            <AdminDashboard session={session} onLogout={handleLogout} />
          </motion.div>
        </motion.div>
      </main>
    );
  }

  // ── Auth screen (login / register) ────────────────────────────────────────
  return (
    <main className="container mx-auto px-4 md:px-6 py-12">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="max-w-2xl mx-auto"
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl gradient-card-teal flex items-center justify-center mx-auto mb-4 shadow-lg">
            <ShieldCheck className="h-8 w-8 text-white" />
          </div>
          <h1 className="font-display font-bold text-3xl text-foreground">
            Hospital Admin Portal
          </h1>
          <p className="text-muted-foreground text-sm mt-2 max-w-sm mx-auto">
            Register your hospital or log in to manage appointments and patient
            bookings.
          </p>
        </div>

        <Tabs
          value={authTab}
          onValueChange={(v) => setAuthTab(v as "login" | "register")}
          data-ocid="hospital_dashboard.tab"
        >
          <TabsList className="w-full mb-6">
            <TabsTrigger
              value="login"
              className="flex-1"
              data-ocid="hospital_dashboard.tab"
            >
              <KeyRound className="h-4 w-4 mr-2" />
              Login
            </TabsTrigger>
            <TabsTrigger
              value="register"
              className="flex-1"
              data-ocid="hospital_dashboard.tab"
            >
              <PlusCircle className="h-4 w-4 mr-2" />
              Register Hospital
            </TabsTrigger>
          </TabsList>

          {/* ── Login Tab ── */}
          <TabsContent value="login">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm space-y-4">
              <div className="space-y-2">
                <Label htmlFor="login-username" className="text-sm font-medium">
                  Username
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="login-username"
                    type="text"
                    placeholder="Enter your admin username"
                    value={usernameInput}
                    onChange={(e) => setUsernameInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void handleLogin()}
                    className="pl-9"
                    data-ocid="hospital_dashboard.input"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    id="login-password"
                    type="password"
                    placeholder="Enter your password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && void handleLogin()}
                    className="pl-9"
                    data-ocid="hospital_dashboard.input"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              {loginError && (
                <p
                  className="text-sm text-destructive text-center"
                  data-ocid="hospital_dashboard.error_state"
                >
                  {loginError}
                </p>
              )}

              <Button
                onClick={() => void handleLogin()}
                disabled={
                  adminLogin.isPending || !usernameInput || !passwordInput
                }
                className="w-full gradient-card-teal text-white border-0 hover:opacity-90 font-medium mt-2 h-11"
                data-ocid="hospital_dashboard.submit_button"
              >
                {adminLogin.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Logging in...
                  </>
                ) : (
                  "Login to Dashboard"
                )}
              </Button>

              <div className="text-center pt-1">
                <p className="text-xs text-muted-foreground">
                  Don't have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setAuthTab("register")}
                    className="text-primary hover:underline font-medium"
                  >
                    Register your hospital
                  </button>
                </p>
              </div>
            </div>
          </TabsContent>

          {/* ── Register Tab ── */}
          <TabsContent value="register">
            <div className="bg-card border border-border rounded-2xl p-6 shadow-sm">
              <RegisterForm onRegistered={() => setAuthTab("login")} />
            </div>
          </TabsContent>
        </Tabs>
      </motion.div>
    </main>
  );
}
