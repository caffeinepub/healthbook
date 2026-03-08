import { Link } from "@tanstack/react-router";
import { Activity, Heart } from "lucide-react";

export function Footer() {
  const currentYear = new Date().getFullYear();
  const utmLink = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`;

  return (
    <footer className="bg-foreground text-background/80 mt-auto">
      <div className="container mx-auto px-4 md:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-3">
              <div className="w-8 h-8 rounded-lg gradient-accent flex items-center justify-center">
                <Activity className="h-4 w-4 text-white" />
              </div>
              <span className="font-display font-bold text-xl text-background">
                HealthBook
              </span>
            </Link>
            <p className="text-sm text-background/60 max-w-xs leading-relaxed">
              Book health checkups at India's top hospitals. Trusted by millions
              for convenient, affordable preventive care.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-background mb-3 text-sm uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2">
              <li>
                <Link
                  to="/hospitals"
                  className="text-sm text-background/60 hover:text-background transition-colors"
                >
                  Find Hospitals
                </Link>
              </li>
              <li>
                <Link
                  to="/my-bookings"
                  className="text-sm text-background/60 hover:text-background transition-colors"
                >
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Cities */}
          <div>
            <h4 className="font-display font-semibold text-background mb-3 text-sm uppercase tracking-wider">
              Top Cities
            </h4>
            <ul className="space-y-2">
              {[
                "Mumbai",
                "Delhi",
                "Bangalore",
                "Chennai",
                "Hyderabad",
                "Pune",
              ].map((city) => (
                <li key={city}>
                  <Link
                    to="/hospitals"
                    search={{ city }}
                    className="text-sm text-background/60 hover:text-background transition-colors"
                  >
                    {city}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-10 pt-6 border-t border-background/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-background/40">
            &copy; {currentYear} HealthBook. All rights reserved.
          </p>
          <p className="text-xs text-background/40 flex items-center gap-1">
            Built with <Heart className="h-3 w-3 text-accent fill-current" />{" "}
            using{" "}
            <a
              href={utmLink}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-background/70 transition-colors underline underline-offset-2"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
