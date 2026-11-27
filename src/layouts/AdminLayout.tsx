import { useState } from 'react';
import { NavLink, Link, useNavigate, Outlet } from 'react-router-dom';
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
} from 'lucide-react';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';

const items = [
  { to: '/admin', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/packages/new', label: 'Create Package', icon: PackagePlus },
  { to: '/admin/packages', label: 'Manage Packages', icon: Package },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/messages', label: 'Messages', icon: MessageSquare },
  { to: '/admin/settings', label: 'Settings', icon: Settings },
];

export default function AdminLayout() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 px-4 py-6">
      {items.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={() => setOpen(false)}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors ${
              isActive
                ? 'bg-gold-500/15 text-gold-400 ring-1 ring-gold-500/30'
                : 'text-navy-300 hover:bg-white/5 hover:text-white'
            }`
          }
        >
          <item.icon className="h-[18px] w-[18px]" />
          {item.label}
        </NavLink>
      ))}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-4">
        <Link
          to="/"
          className="flex items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-navy-300 transition-colors hover:bg-white/5 hover:text-white"
        >
          ← Public Website
        </Link>
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-navy-300 transition-colors hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut className="h-[18px] w-[18px]" /> Sign Out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-charcoal-950">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/5 bg-charcoal-900 lg:flex">
        <div className="border-b border-white/5 px-6 py-5">
          <Logo variant="light" />
        </div>
        {nav}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-charcoal-900 shadow-elevated">
            <div className="flex items-center justify-between border-b border-white/5 px-5 py-4">
              <Logo variant="light" />
              <button onClick={() => setOpen(false)} className="p-1.5 text-navy-300">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-white/5 bg-charcoal-900/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <button
              className="rounded-lg p-2 text-white hover:bg-white/10 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-4">
              <span className="hidden text-sm text-navy-300 sm:block">
                Operations Console
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gold-500 text-sm font-semibold text-navy-950">
                {user?.name?.[0]?.toUpperCase() ?? 'A'}
              </span>
            </div>
          </div>
        </header>
        <main className="flex-1 px-4 py-8 text-white sm:px-6 lg:px-8"><Outlet /></main>
      </div>
    </div>
  );
}
