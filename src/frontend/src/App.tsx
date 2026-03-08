import { Toaster } from "@/components/ui/sonner";
import {
  Outlet,
  RouterProvider,
  createRootRoute,
  createRoute,
  createRouter,
  redirect,
} from "@tanstack/react-router";
import { Footer } from "./components/Footer";
import { Navbar } from "./components/Navbar";
import { RegisterModal } from "./components/RegisterModal";
import { BookingsPage } from "./pages/BookingsPage";
import { DistrictHospitalsPage } from "./pages/DistrictHospitalsPage";
import { DistrictsPage } from "./pages/DistrictsPage";
import { HomePage } from "./pages/HomePage";
import { HospitalDashboardPage } from "./pages/HospitalDashboardPage";
import { HospitalDetailPage } from "./pages/HospitalDetailPage";
import { HospitalsPage } from "./pages/HospitalsPage";
import { PatientDashboardPage } from "./pages/PatientDashboardPage";

// Root layout
const rootRoute = createRootRoute({
  component: () => (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <div className="flex-1">
        <Outlet />
      </div>
      <Footer />
      <Toaster position="top-right" richColors />
      <RegisterModal />
    </div>
  ),
});

// Routes
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const hospitalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/hospitals",
  component: HospitalsPage,
});

const hospitalDetailRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/hospitals/$id",
  component: HospitalDetailPage,
});

// /my-bookings → PatientDashboardPage
const myBookingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/my-bookings",
  component: PatientDashboardPage,
});

// Legacy /bookings → redirect to /my-bookings
const bookingsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/bookings",
  component: BookingsPage,
});

const districtsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/districts",
  component: DistrictsPage,
});

// /districts/:state/:district → DistrictHospitalsPage
const districtHospitalsStateRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/districts/$state/$district",
  component: DistrictHospitalsPage,
});

// Legacy /districts/:district → redirect to districts
const districtHospitalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/districts/$district",
  component: DistrictHospitalsPage,
});

// /hospital-dashboard → HospitalDashboardPage
const hospitalDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/hospital-dashboard",
  component: HospitalDashboardPage,
});

// Legacy /dashboard/patient
const patientDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/patient",
  component: PatientDashboardPage,
});

// Legacy /dashboard/hospital
const legacyHospitalDashboardRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/dashboard/hospital",
  component: HospitalDashboardPage,
});

const catchAllRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  beforeLoad: () => {
    throw redirect({ to: "/" });
  },
  component: () => null,
});

const routeTree = rootRoute.addChildren([
  indexRoute,
  hospitalsRoute,
  hospitalDetailRoute,
  myBookingsRoute,
  bookingsRoute,
  districtsRoute,
  districtHospitalsStateRoute,
  districtHospitalsRoute,
  hospitalDashboardRoute,
  patientDashboardRoute,
  legacyHospitalDashboardRoute,
  catchAllRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
