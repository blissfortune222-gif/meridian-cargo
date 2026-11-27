import { useState } from 'react';
import { NavLink, Link, useNavigate, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  PackagePlus,
  Package,
  CreditCard,
  MessageSquare,
  UserCircle,
  LogOut,
  Menu,
  X,
} from 'lucide-react';
import Logo from '@/components/Logo';
import { useAuth } from '@/contexts/AuthContext';

const items = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/dashboard/packages/new', label: 'Create Package', icon: PackagePlus },
  { to: '/dashboard/packages', label: 'My Packages', icon: Package },
  { to: '/dashboard/payment', label: 'Payments', icon: CreditCard },
  { to: '/dashboard/messages', label: 'Messages', icon: MessageSquare },
  { to: '/dashboard/profile', label: 'Profile', icon: UserCircle },
];

export default function DashboardLayout() {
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
                ? 'bg-navy-900 text-gold-400'
                : 'text-charcoal-600 hover:bg-navy-50 hover:text-navy-900'
            }`
          }
        >
          <item.icon className="h-[18px] w-[18px]" />
          {item.label}
        </NavLink>
      ))}
      <div className="mt-auto border-t border-navy-100 pt-4">
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium text-charcoal-600 transition-colors hover:bg-red-50 hover:text-red-600"
        >
          <LogOut className="h-[18px] w-[18px]" /> Sign Out
        </button>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-screen bg-navy-50/40">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-navy-100 bg-white lg:flex">
        <div className="border-b border-navy-100 px-6 py-5">
          <Logo />
        </div>
        {nav}
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-navy-950/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-72 flex-col bg-white shadow-elevated">
            <div className="flex items-center justify-between border-b border-navy-100 px-5 py-4">
              <Logo />
              <button onClick={() => setOpen(false)} className="p-1.5 text-charcoal-500">
                <X className="h-5 w-5" />
              </button>
            </div>
            {nav}
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 border-b border-navy-100 bg-white/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
            <button
              className="rounded-lg p-2 text-navy-900 hover:bg-navy-50 lg:hidden"
              onClick={() => setOpen(true)}
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="hidden lg:block" />
            <div className="flex items-center gap-4">
              <span className="text-sm text-charcoal-600">
                {user ? (
                  <>
                    Signed in as{' '}
                    <span className="font-semibold text-navy-900">{user.name}</span>
                  </>
                ) : (
                  <Link to="/login" className="font-medium text-gold-700 hover:underline">
                    Sign in
                  </Link>
                )}
              </span>
              <span className="flex h-9 w-9 items-center justify-center rounded-full bg-navy-900 text-sm font-semibold text-gold-400">
                {user?.name?.[0]?.toUpperCase() ?? 'G'}
              </span>
            </div>
          </div>
        </header>
        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-8"><Outlet /></main>
      </div>
    </div>
  );
}
