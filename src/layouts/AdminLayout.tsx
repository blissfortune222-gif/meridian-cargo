import { useState } from "react";
import { NavLink, Outlet, Navigate, useNavigate } from "react-router-dom";

import {
  LayoutDashboard,
  PackagePlus,
  Package,
  Users,
  MessageSquare,
  Settings,
  LogOut,
  Menu,
  X,
  CreditCard,
} from "lucide-react";

import Logo from "@/components/Logo";
import { useAuth } from "@/contexts/AuthContext";

export default function AdminLayout() {
  const { user, logout, loading } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isAdmin =
    user?.role?.toLowerCase() === "admin" ||
    (user?.email ?? "").trim().toLowerCase() === "admin@gmail.com";

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />
          <p className="mt-4 text-sm font-medium text-slate-600">
            Loading administration...
          </p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  const navItems = [
    {
      label: "Overview",
      path: "/admin",
      icon: LayoutDashboard,
      end: true,
    },
    {
      label: "Create Package",
      path: "/admin/packages/new",
      icon: PackagePlus,
    },
    {
      label: "Manage Packages",
      path: "/admin/packages",
      icon: Package,
    },
    // {
    //   label: "Customers",
    //   path: "/admin/customers",
    //   icon: Users,
    // },
    {
      label: "Payments",
      path: "/admin/payments",
      icon: CreditCard,
    },
    {
      label: "Messages",
      path: "/admin/messages",
      icon: MessageSquare,
    },
    {
      label: "Settings",
      path: "/admin/settings",
      icon: Settings,
    },
  ];

  const handleLogout = async () => {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6F9]">
      {/* MOBILE OVERLAY */}
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close sidebar"
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#101B2D] text-white shadow-2xl transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}>
        {/* LOGO */}
        <div className="flex h-20 items-center justify-between border-b bg-hw border-white/10 px-6">
          <Logo />

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            aria-label="Close menu"
            className="rounded-lg p-2 text-slate-300 hover:bg-white/10 hover:text-white lg:hidden">
            <X size={22} />
          </button>
        </div>

        {/* ADMIN PROFILE */}
        <div className="border-b border-white/10 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#C6A15B]/15 text-lg font-bold text-[#E5C47D]">
              {user.name?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="min-w-0">
              <p className="truncate font-semibold text-white">
                {user.name || "Administrator"}
              </p>

              <p className="truncate text-xs text-slate-300">{user.email}</p>
            </div>
          </div>

          <p className="mt-5 text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400">
            Administration
          </p>
        </div>

        {/* NAVIGATION */}
        <nav className="flex-1 space-y-1.5 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Workspace
          </p>

          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all duration-200 ${
                    isActive
                      ? "bg-[#C6A15B] text-[#101B2D] shadow-md shadow-black/10"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`
                }>
                <Icon size={19} strokeWidth={2} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* SIDEBAR FOOTER */}
        <div className="border-t border-white/10 p-4">
          <button
            type="button"
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-slate-300 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50">
            <LogOut size={19} />
            {loggingOut ? "Signing out..." : "Sign Out"}
          </button>

          <p className="mt-3 px-4 text-[10px] text-slate-500">
            Meridian Cargo Administration
          </p>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <div className="min-h-screen lg:pl-72">
        {/* TOP HEADER */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-8">
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="rounded-lg p-2 text-slate-700 transition hover:bg-slate-100 lg:hidden">
              <Menu size={23} />
            </button>

            <div>
              <p className="font-bold text-[#101B2D]">Meridian Cargo</p>

              <p className="text-xs font-medium text-slate-500">
                Administration Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold text-slate-800">
                {user.name}
              </p>

              <p className="text-xs text-slate-500">Administrator</p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#101B2D] font-bold text-[#E5C47D]">
              {user.name?.charAt(0)?.toUpperCase() || "A"}
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="min-h-[calc(100vh-5rem)] p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
