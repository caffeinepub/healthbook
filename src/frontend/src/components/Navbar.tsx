import { Button } from "@/components/ui/button";
import { Link, useRouterState } from "@tanstack/react-router";
import { Activity, Menu, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function Navbar() {
  const { identity, login, clear, isLoggingIn, isInitializing } =
    useInternetIdentity();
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

        {/* Auth Button */}
        <div className="hidden md:flex items-center gap-3">
          {isInitializing ? (
            <div className="h-9 w-24 rounded-md bg-muted animate-pulse" />
          ) : isAuthenticated ? (
            <Button
              variant="outline"
              size="sm"
              onClick={clear}
              data-ocid="nav.logout_button"
              className="border-border text-foreground hover:bg-destructive hover:text-white hover:border-destructive transition-all"
            >
              Logout
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={login}
              disabled={isLoggingIn}
              data-ocid="nav.login_button"
              className="gradient-accent text-white border-0 hover:opacity-90 transition-opacity"
            >
              {isLoggingIn ? "Logging in..." : "Login"}
            </Button>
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
            <div className="pt-2 border-t border-border">
              {isAuthenticated ? (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    clear();
                    setMenuOpen(false);
                  }}
                  data-ocid="nav.logout_button"
                  className="w-full"
                >
                  Logout
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => {
                    login();
                    setMenuOpen(false);
                  }}
                  disabled={isLoggingIn}
                  data-ocid="nav.login_button"
                  className="w-full gradient-accent text-white border-0"
                >
                  {isLoggingIn ? "Logging in..." : "Login"}
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
