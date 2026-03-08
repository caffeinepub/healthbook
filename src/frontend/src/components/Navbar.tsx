import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, ChevronDown, LogOut, Menu, User, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { usePatient } from "../context/PatientContext";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function Navbar() {
  const {
    identity,
    login,
    clear: clearII,
    isLoggingIn,
    isInitializing,
  } = useInternetIdentity();
  const { patient, clearPatient, openRegisterModal } = usePatient();
  const isAuthenticated = !!identity;
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    {
      href: "/hospitals" as const,
      label: "Find Hospitals",
      id: "nav.hospitals_link",
    },
    {
      href: "/districts" as const,
      label: "Districts",
      id: "nav.districts_link",
    },
    ...(isAuthenticated
      ? [
          {
            href: "/my-bookings" as const,
            label: "My Bookings",
            id: "nav.bookings_link",
          },
        ]
      : []),
    {
      href: "/hospital-dashboard" as const,
      label: "Hospital Admin",
      id: "nav.hospital_dashboard_link",
    },
  ];

  const handleLogout = () => {
    clearII();
    clearPatient();
  };

  const initials = patient?.name
    ? patient.name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "?";

  return (
    <header className="sticky top-0 z-50 w-full bg-card/95 backdrop-blur-md border-b border-border shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4 md:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg gradient-card-teal flex items-center justify-center">
            <Activity className="h-4 w-4 text-white" />
          </div>
          <span className="font-display font-bold text-xl text-foreground group-hover:text-primary transition-colors">
            HealthBook
          </span>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-6">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              to={link.href}
              data-ocid={link.id}
              className={`text-sm font-medium transition-colors hover:text-primary ${
                currentPath === link.href
                  ? "text-primary"
                  : "text-muted-foreground"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        {/* Auth Controls — Desktop */}
        <div className="hidden md:flex items-center gap-3">
          {isInitializing ? (
            <div className="h-9 w-24 rounded-md bg-muted animate-pulse" />
          ) : patient ? (
            // Patient is registered via OTP
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-border bg-secondary/50 hover:bg-secondary transition-colors text-sm"
                  data-ocid="nav.toggle"
                >
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  <span className="font-medium text-foreground max-w-24 truncate">
                    {patient.name.split(" ")[0]}
                  </span>
                  <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="w-52"
                data-ocid="nav.dropdown_menu"
              >
                <div className="px-3 py-2 border-b border-border">
                  <p className="font-semibold text-sm text-foreground">
                    {patient.name}
                  </p>
                  <p className="text-xs text-muted-foreground truncate">
                    {patient.contact}
                  </p>
                </div>
                {isAuthenticated && (
                  <DropdownMenuItem asChild>
                    <Link
                      to="/my-bookings"
                      className="cursor-pointer"
                      data-ocid="nav.bookings_link"
                    >
                      <User className="h-4 w-4 mr-2" />
                      My Bookings
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={handleLogout}
                  className="text-destructive cursor-pointer focus:text-destructive"
                  data-ocid="nav.logout_button"
                >
                  <LogOut className="h-4 w-4 mr-2" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : isAuthenticated ? (
            // II authenticated but no OTP registration
            <Button
              variant="outline"
              size="sm"
              onClick={clearII}
              data-ocid="nav.logout_button"
              className="border-border text-foreground hover:bg-destructive hover:text-white hover:border-destructive transition-all"
            >
              Logout
            </Button>
          ) : (
            // Not registered at all
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={openRegisterModal}
                data-ocid="nav.open_modal_button"
                className="border-primary text-primary hover:bg-primary hover:text-white"
              >
                Register / Login
              </Button>
              <Button
                size="sm"
                onClick={login}
                disabled={isLoggingIn}
                data-ocid="nav.login_button"
                className="gradient-accent text-white border-0 hover:opacity-90 transition-opacity"
              >
                {isLoggingIn ? "Logging in..." : "II Login"}
              </Button>
            </div>
          )}
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="md:hidden p-2 rounded-md hover:bg-muted transition-colors"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.15 }}
            className="md:hidden border-t border-border bg-card px-4 py-4 flex flex-col gap-3"
          >
            {navLinks.map((link) => (
              <Link
                key={link.href}
                to={link.href}
                data-ocid={link.id}
                onClick={() => setMenuOpen(false)}
                className={`text-sm font-medium py-2 transition-colors hover:text-primary ${
                  currentPath === link.href
                    ? "text-primary"
                    : "text-muted-foreground"
                }`}
              >
                {link.label}
              </Link>
            ))}
            <div className="pt-2 border-t border-border space-y-2">
              {patient ? (
                <>
                  <div className="flex items-center gap-2 py-1">
                    <Avatar className="h-7 w-7">
                      <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                        {initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="text-sm font-semibold">{patient.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {patient.contact}
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      handleLogout();
                      setMenuOpen(false);
                    }}
                    data-ocid="nav.logout_button"
                    className="w-full text-destructive border-destructive hover:bg-destructive hover:text-white"
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    Logout
                  </Button>
                </>
              ) : isAuthenticated ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    clearII();
                    setMenuOpen(false);
                  }}
                  data-ocid="nav.logout_button"
                  className="w-full"
                >
                  Logout
                </Button>
              ) : (
                <>
                  <Button
                    size="sm"
                    onClick={() => {
                      openRegisterModal();
                      setMenuOpen(false);
                    }}
                    data-ocid="nav.open_modal_button"
                    className="w-full gradient-card-teal text-white border-0"
                  >
                    Register / Login
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      login();
                      setMenuOpen(false);
                    }}
                    disabled={isLoggingIn}
                    data-ocid="nav.login_button"
                    className="w-full"
                  >
                    {isLoggingIn ? "Logging in..." : "II Login"}
                  </Button>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
