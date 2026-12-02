import { useState } from "react";
import { Link, NavLink, useNavigate, Outlet } from "react-router-dom";
import { Menu, X, ChevronRight, Mail, Phone, MapPin } from "lucide-react";
import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { to: "/", label: "Home" },
  { to: "/air-freight", label: "Air Freight" },
  { to: "/sea-freight", label: "Sea Freight" },
  { to: "/tracking", label: "Tracking" },
  { to: "/contact", label: "Contact" },
];

export default function PublicLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  const linkCls = ({ isActive }: { isActive: boolean }) =>
    `text-sm font-medium transition-colors ${
      isActive ? "text-gold-600" : "text-navy-800 hover:text-gold-600"
    }`;

  return (
    <div className="flex min-h-screen flex-col bg-white">
      <header className="sticky top-0 z-40 border-b border-navy-100 bg-white/90 backdrop-blur-md">
        <div className="container-app flex h-[72px] items-center justify-between py-3">
          <Logo />
          <nav className="hidden items-center gap-8 lg:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={linkCls}
                end={item.to === "/"}>
                {item.label}
              </NavLink>
            ))}
          </nav>
          <div className="hidden items-center gap-3 lg:flex">
            <Link
              to={user ? "/dashboard" : "/login"}
              className="rounded-lg px-4 py-2 text-sm font-medium text-navy-800 transition-colors hover:text-gold-600">
              {user ? "My Dashboard" : "Sign In"}
            </Link>
            <Link
              to="/register"
              className="rounded-lg bg-navy-900 px-4 py-2 text-sm font-medium text-white shadow-soft transition-colors hover:bg-navy-800">
              Get a Quote
            </Link>
          </div>
          <button
            className="rounded-lg p-2 text-navy-900 hover:bg-navy-50 lg:hidden"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle menu">
            {menuOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
        {menuOpen && (
          <div className="border-t border-navy-100 bg-white lg:hidden">
            <nav className="container-app flex flex-col gap-1 py-4">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === "/"}
                  onClick={() => setMenuOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-navy-50 text-gold-600"
                        : "text-navy-800 hover:bg-navy-50"
                    }`
                  }>
                  {item.label}
                  <ChevronRight className="h-4 w-4 text-charcoal-300" />
                </NavLink>
              ))}
              <div className="mt-2 flex gap-3 border-t border-navy-100 pt-4">
                <Link
                  to={user ? "/dashboard" : "/login"}
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg border border-navy-200 px-4 py-2.5 text-center text-sm font-medium text-navy-900">
                  {user ? "My Dashboard" : "Sign In"}
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMenuOpen(false)}
                  className="flex-1 rounded-lg bg-navy-900 px-4 py-2.5 text-center text-sm font-medium text-white">
                  Get a Quote
                </Link>
              </div>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="bg-navy-950 text-navy-200">
        <div className="container-app grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Logo variant="light" />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-navy-300">
              Premium international freight forwarding by air and sea — precise,
              punctual and transparent from door to door.
            </p>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
              Services
            </h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link
                  to="/air-freight"
                  className="transition-colors hover:text-gold-300">
                  Air Freight
                </Link>
              </li>
              <li>
                <Link
                  to="/sea-freight"
                  className="transition-colors hover:text-gold-300">
                  Sea Freight
                </Link>
              </li>
              <li>
                <Link
                  to="/tracking"
                  className="transition-colors hover:text-gold-300">
                  Shipment Tracking
                </Link>
              </li>
              <li>
                <Link
                  to="/dashboard"
                  className="transition-colors hover:text-gold-300">
                  Customer Portal
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm">
              {/* <li><Link to="/contact" className="transition-colors hover:text-gold-300">Contact Us</Link></li> */}
              <li>
                <Link
                  to="/login"
                  className="transition-colors hover:text-gold-300">
                  Sign In
                </Link>
              </li>
              <li>
                <Link
                  to="/register"
                  className="transition-colors hover:text-gold-300">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="mb-4 text-sm font-semibold uppercase tracking-wider text-gold-400">
              Contact
            </h4>
            <ul className="space-y-3 text-sm">
              <li className="flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-gold-500" />
                440 Harbor Point Drive, New York, NY
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-gold-500" />
                +1 212 555 0184
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-gold-500" />
                hello@meridiancargo.com
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10">
          <div className="container-app flex flex-col items-center justify-between gap-2 py-5 text-xs text-navy-300 sm:flex-row">
            <p>© 2026 Meridian Cargo International. All rights reserved.</p>
            <button
              onClick={() => navigate("/admin")}
              className="transition-colors hover:text-gold-300">
              Staff Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
