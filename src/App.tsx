import { useEffect } from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from 'react-router-dom';
import { PackageProvider } from '@/contexts/PackageContext';
import { AuthProvider } from '@/contexts/AuthContext';
import { ChatProvider } from '@/contexts/ChatContext';

import PublicLayout from '@/layouts/PublicLayout';
import DashboardLayout from '@/layouts/DashboardLayout';
import AdminLayout from '@/layouts/AdminLayout';

import HomePage from '@/pages/public/HomePage';
import AirFreightPage from '@/pages/public/AirFreightPage';
import SeaFreightPage from '@/pages/public/SeaFreightPage';
import TrackingPage from '@/pages/public/TrackingPage';
import ContactPage from '@/pages/public/ContactPage';
import LoginPage from '@/pages/public/LoginPage';
import RegisterPage from '@/pages/public/RegisterPage';

import CustomerDashboardPage from '@/pages/customer/CustomerDashboardPage';
import CreatePackagePage from '@/pages/customer/CreatePackagePage';
import MyPackagesPage from '@/pages/customer/MyPackagesPage';
import PaymentPage from '@/pages/customer/PaymentPage';
import CustomerMessagesPage from '@/pages/customer/CustomerMessagesPage';
import ProfilePage from '@/pages/customer/ProfilePage';

import PackageDetailsPage from '@/pages/shared/PackageDetailsPage';

import AdminOverviewPage from '@/pages/admin/AdminOverviewPage';
import AdminManagePackagesPage from '@/pages/admin/AdminManagePackagesPage';
import AdminEditPackagePage from '@/pages/admin/AdminEditPackagePage';
import AdminCustomersPage from '@/pages/admin/AdminCustomersPage';
import AdminMessagesPage from '@/pages/admin/AdminMessagesPage';
import AdminSettingsPage from '@/pages/admin/AdminSettingsPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
      <p className="font-display text-6xl font-semibold text-navy-100">404</p>
      <h1 className="font-display text-2xl font-semibold text-navy-900">Page not found</h1>
      <p className="text-sm text-charcoal-600">The page you are looking for does not exist.</p>
      <a
        href="/"
        className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800"
      >
        Back to Home
      </a>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <PackageProvider>
          <ChatProvider>
            <ScrollToTop />
            <Routes>
              {/* Public website */}
              <Route element={<PublicLayout />}>
                <Route index element={<HomePage />} />
                <Route path="air-freight" element={<AirFreightPage />} />
                <Route path="sea-freight" element={<SeaFreightPage />} />
                <Route path="tracking" element={<TrackingPage />} />
                <Route path="contact" element={<ContactPage />} />
                <Route path="*" element={<NotFound />} />
              </Route>

              {/* Auth (standalone layouts) */}
              <Route path="login" element={<LoginPage />} />
              <Route path="register" element={<RegisterPage />} />

              {/* Customer dashboard */}
              <Route path="dashboard" element={<DashboardLayout />}>
                <Route index element={<CustomerDashboardPage />} />
                <Route path="packages/new" element={<CreatePackagePage />} />
                <Route path="packages" element={<MyPackagesPage />} />
                <Route path="packages/:id" element={<PackageDetailsPage />} />
                <Route path="payment" element={<PaymentPage />} />
                <Route path="messages" element={<CustomerMessagesPage />} />
                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Admin dashboard */}
              <Route path="admin" element={<AdminLayout />}>
                <Route index element={<AdminOverviewPage />} />
                <Route path="packages/new" element={<CreatePackagePage role="admin" />} />
                <Route path="packages" element={<AdminManagePackagesPage />} />
                <Route path="packages/:id" element={<PackageDetailsPage isAdmin />} />
                <Route path="packages/:id/edit" element={<AdminEditPackagePage />} />
                <Route path="customers" element={<AdminCustomersPage />} />
                <Route path="messages" element={<AdminMessagesPage />} />
                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </ChatProvider>
        </PackageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
