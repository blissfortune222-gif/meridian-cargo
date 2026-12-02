import { useState } from "react";
import {
  NavLink,
  Link,
  useNavigate,
  Outlet,
  Navigate,
  useLocation,
} from "react-router-dom";

import {
  LayoutDashboard,
  PackagePlus,
  Package,
  CreditCard,
  MessageSquare,
  UserCircle,
  Settings,
  LogOut,
  Menu,
  X,
} from "lucide-react";

import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";

const ADMIN_EMAIL = "admin@gmail.com";

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);

  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Use the authenticated backend role first.
  // Email is a fallback for your current admin account.
  const isAdmin =
    user?.role?.toLowerCase() === "admin" ||
    (user?.email ?? "").trim().toLowerCase() === ADMIN_EMAIL;

  // Protect the dashboard from unauthenticated users.
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Hide admin-only pages from customers.
  if (
    (location.pathname.startsWith("/dashboard/administration") ||
      location.pathname.startsWith("/admin")) &&
    !isAdmin
  ) {
    return <Navigate to="/dashboard" replace />;
  }

  const items = [
    {
      to: "/dashboard",
      label: "Overview",
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: isAdmin ? "/admin/packages/new" : "/dashboard/packages/new",
      label: "Create Package",
      icon: PackagePlus,
    },
    {
      to: isAdmin ? "/admin/packages" : "/dashboard/packages",
      label: isAdmin ? "Manage Packages" : "My Packages",
      icon: Package,
    },
    {
      to: "/dashboard/payment",
      label: "Payments",
      icon: CreditCard,
    },
    {
      to: "/dashboard/messages",
      label: "Messages",
      icon: MessageSquare,
    },
    ...(isAdmin
      ? [
          {
            to: "/dashboard/administration",
            label: "Administration",
            icon: Settings,
          },
        ]
      : []),
    {
      to: "/dashboard/profile",
      label: "Profile",
      icon: UserCircle,
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const closeMobileMenu = () => {
    setOpen(false);
  };

  const sidebarContent = (
    <>
      <div className="flex items-center justify-between border-b border-white/10 px-6 py-5">
        <Link to="/dashboard" onClick={closeMobileMenu}>
          <Logo />
        </Link>

        <button
          type="button"
          onClick={closeMobileMenu}
          className="rounded-lg p-2 text-gray-400 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close menu">
          <X size={22} />
        </button>
      </div>

      <div className="border-b border-white/10 px-6 py-5">
        <p className="text-xs uppercase tracking-widest text-gray-500">
          Signed in as
        </p>

        <p className="mt-2 truncate text-sm font-semibold text-white">
          {user.name || user.email}
        </p>

        <span
          className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-medium ${
            isAdmin
              ? "bg-amber-400/10 text-amber-300"
              : "bg-blue-400/10 text-blue-300"
          }`}>
          {isAdmin ? "Administrator" : "Customer"}
        </span>
      </div>

      <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-widest text-gray-500">
          Menu
        </p>

        {items.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={closeMobileMenu}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-amber-400 text-[#101820]"
                    : "text-gray-400 hover:bg-white/5 hover:text-white"
                }`
              }>
              <Icon size={19} />
              <span>{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      <div className="border-t border-white/10 p-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-gray-400 transition hover:bg-red-500/10 hover:text-red-400">
          <LogOut size={19} />
          <span>Sign Out</span>
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-[#0b1118] text-white">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-72 flex-col border-r border-white/10 bg-[#101820] lg:flex">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            onClick={closeMobileMenu}
            className="absolute inset-0 bg-black/70"
            aria-label="Close sidebar"
          />

          <aside className="absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-white/10 bg-[#101820] shadow-2xl">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="min-h-screen bg-white lg:pl-72">
        {/* Top Header */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-white/10 bg-[#101820]/95 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="rounded-lg p-2 text-gray-300 transition hover:bg-white/10 lg:hidden"
              aria-label="Open menu">
              <Menu size={23} />
            </button>

            <div>
              <p className="text-sm font-semibold text-white">
                {isAdmin ? "Administration Portal" : "Customer Portal"}
              </p>

              <p className="hidden text-xs text-gray-500 sm:block">
                Meridian Cargo
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-white">
                {user.name || "Account"}
              </p>
              <p className="text-xs text-gray-500">{user.email}</p>
            </div>

            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-400/10 text-amber-300">
              <UserCircle size={21} />
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
