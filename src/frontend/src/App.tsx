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
import { BookingsPage } from "./pages/BookingsPage";
import { DistrictHospitalsPage } from "./pages/DistrictHospitalsPage";
import { DistrictsPage } from "./pages/DistrictsPage";
import { HomePage } from "./pages/HomePage";
import { HospitalDetailPage } from "./pages/HospitalDetailPage";
import { HospitalsPage } from "./pages/HospitalsPage";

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

const districtHospitalsRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/districts/$district",
  component: DistrictHospitalsPage,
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
  bookingsRoute,
  districtsRoute,
  districtHospitalsRoute,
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
