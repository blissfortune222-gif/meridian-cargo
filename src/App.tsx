import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  useLocation,
  Navigate,
} from "react-router-dom";

import { PackageProvider } from "@/contexts/PackageContext";
import { AuthProvider } from "@/contexts/AuthContext";
import { ChatProvider } from "@/contexts/ChatContext";

import PublicLayout from "@/layouts/PublicLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import AdminLayout from "@/layouts/AdminLayout";

import HomePage from "@/pages/public/HomePage";
import AirFreightPage from "@/pages/public/AirFreightPage";
import SeaFreightPage from "@/pages/public/SeaFreightPage";
import TrackingPage from "@/pages/public/TrackingPage";
import ContactPage from "@/pages/public/ContactPage";
import LoginPage from "@/pages/public/LoginPage";
import RegisterPage from "@/pages/public/RegisterPage";

import CustomerDashboardPage from "@/pages/customer/CustomerDashboardPage";
import CreatePackagePage from "@/pages/customer/CreatePackagePage";
import MyPackagesPage from "@/pages/customer/MyPackagesPage";
import PaymentPage from "@/pages/customer/PaymentPage";
import CustomerMessagesPage from "@/pages/customer/CustomerMessagesPage";
import ProfilePage from "@/pages/customer/ProfilePage";
import EditPackagePage from "@/pages/customer/EditPackagePage";

import PackageDetailsPage from "@/pages/shared/PackageDetailsPage";

import AdminOverviewPage from "@/pages/admin/AdminOverviewPage";
import AdminManagePackagesPage from "@/pages/admin/AdminManagePackagesPage";
import AdminEditPackagePage from "@/pages/admin/AdminEditPackagePage";
import AdminCustomersPage from "@/pages/admin/AdminCustomersPage";
import AdminMessagesPage from "@/pages/admin/AdminMessagesPage";
import AdminSettingsPage from "@/pages/admin/AdminSettingsPage";
import AdminPaymentsPage from "@/pages/admin/AdminPaymentsPage";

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

      <h1 className="font-display text-2xl font-semibold text-navy-900">
        Page not found
      </h1>

      <p className="text-sm text-charcoal-600">
        The page you are looking for does not exist.
      </p>

      <a
        href="/"
        className="rounded-lg bg-navy-900 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-navy-800">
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
              {/* Public Website */}
              <Route element={<PublicLayout />}>
                <Route index element={<HomePage />} />
                <Route path="air-freight" element={<AirFreightPage />} />
                <Route path="sea-freight" element={<SeaFreightPage />} />
                <Route path="tracking" element={<TrackingPage />} />
                <Route path="contact" element={<ContactPage />} />
              </Route>

              {/* Authentication */}
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />

              {/* Customer Dashboard */}
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<CustomerDashboardPage />} />

                <Route
                  path="packages/new"
                  element={<CreatePackagePage role="customer" />}
                />

                <Route path="packages" element={<MyPackagesPage />} />

                <Route path="packages/:id" element={<PackageDetailsPage />} />

                <Route path="packages/:id/edit" element={<EditPackagePage />} />

                <Route path="payment" element={<PaymentPage />} />

                <Route path="messages" element={<CustomerMessagesPage />} />

                <Route path="profile" element={<ProfilePage />} />
              </Route>

              {/* Separate Admin Dashboard */}
              {/* Every admin page is nested inside AdminLayout */}
              <Route path="/admin" element={<AdminLayout />}>
                {/* Admin Overview */}
                <Route index element={<AdminOverviewPage />} />
                <Route path="payments" element={<AdminPaymentsPage />} />
                {/* Create Package */}
                <Route
                  path="packages/new"
                  element={<CreatePackagePage role="admin" />}
                />

                {/* Manage Packages */}
                <Route path="packages" element={<AdminManagePackagesPage />} />

                {/* Package Details */}
                <Route
                  path="packages/:id"
                  element={<PackageDetailsPage isAdmin />}
                />

                {/* Edit Package */}
                <Route
                  path="packages/:id/edit"
                  element={<AdminEditPackagePage />}
                />
                {/* "customers" element={<AdminCustomersPage />} /> */}

                <Route path="messages" element={<AdminMessagesPage />} />

                <Route path="settings" element={<AdminSettingsPage />} />
              </Route>

              {/* Fallback */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </ChatProvider>
        </PackageProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
