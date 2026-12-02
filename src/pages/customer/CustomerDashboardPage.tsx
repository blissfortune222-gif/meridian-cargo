import { useEffect, useMemo } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  CheckCircle2,
  Clock,
  Truck,
  ArrowRight,
  Wallet,
  MapPin,
  CalendarDays,
  PackageCheck,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import StatusBadge from "@/components/StatusBadge";
import Button from "@/components/Button";

import { usePackages } from "@/contexts/PackageContext";
import { useAuth } from "@/contexts/AuthContext";

import { formatCurrency, formatDate } from "@/utils/format";

export default function CustomerDashboardPage() {
  const { packages } = usePackages();
  const { user } = useAuth();

  const customerId = user?.id ? String(user.id) : "";

  const mine = useMemo(() => {
    if (!customerId) return [];

    return packages.filter(
      (pkg) => String(pkg.customerId ?? "") === customerId,
    );
  }, [packages, customerId]);

  const recentShipments = useMemo(
    () =>
      [...mine]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 5),
    [mine],
  );

  const active = useMemo(
    () =>
      mine.filter((pkg) => !["Delivered", "Cancelled"].includes(pkg.status)),
    [mine],
  );

  const delivered = useMemo(
    () => mine.filter((pkg) => pkg.status === "Delivered"),
    [mine],
  );

  const spend = useMemo(
    () =>
      mine
        .filter((pkg) => pkg.status !== "Cancelled")
        .reduce((sum, pkg) => sum + (Number(pkg.estimatedCost) || 0), 0),
    [mine],
  );

  const nextDelivery = useMemo(
    () =>
      [...active]
        .filter((pkg) => pkg.estimatedDelivery)
        .sort(
          (a, b) =>
            new Date(a.estimatedDelivery).getTime() -
            new Date(b.estimatedDelivery).getTime(),
        )[0],
    [active],
  );

  const firstName = user?.name?.split(" ")[0] || "Customer";

  useEffect(() => {
    console.groupCollapsed(
      "[Customer Dashboard] Package ownership diagnostics",
    );

    console.log("Authenticated user:", user);
    console.log("Authenticated customer ID:", customerId);
    console.log("Authenticated customer email:", user?.email);
    console.log("Packages received from PackageContext:", packages);
    console.log("Total packages received:", packages.length);

    console.table(
      packages.map((pkg) => ({
        id: pkg.id,
        trackingNumber: pkg.trackingNumber,
        customerId: pkg.customerId,
        authenticatedCustomerId: customerId,
        customerIdMatches: String(pkg.customerId ?? "") === customerId,
        senderEmail: pkg.senderEmail,
        status: pkg.status,
        estimatedCost: pkg.estimatedCost,
        createdAt: pkg.createdAt,
      })),
    );

    console.log("Packages belonging to this customer:", mine);
    console.log("Customer package count:", mine.length);
    console.log("Recent shipments:", recentShipments);
    console.log("Active shipments:", active);
    console.log("Delivered shipments:", delivered);
    console.log("Estimated spend:", spend);
    console.log("Next delivery:", nextDelivery);

    if (!user) {
      console.warn("No authenticated user found.");
    }

    if (user && !customerId) {
      console.error(
        "Authenticated user does not have an ID. Check AuthContext.",
      );
    }

    if (packages.length > 0 && mine.length === 0) {
      console.error(
        "Packages were received, but none has a customerId matching the authenticated user ID.",
      );

      console.error(
        "Check backend createPackage(), GraphQL Package type, and PackageContext query.",
      );
    }

    if (packages.length === 0 && user) {
      console.warn(
        "No packages were received. Check listPackages resolver and PackageContext request.",
      );
    }

    console.groupEnd();
  }, [
    user,
    customerId,
    packages,
    mine,
    recentShipments,
    active,
    delivered,
    spend,
    nextDelivery,
  ]);

  const stats = [
    {
      label: "Total Shipments",
      value: mine.length.toString(),
      icon: Package,
    },
    {
      label: "Active Shipments",
      value: active.length.toString(),
      icon: Truck,
    },
    {
      label: "Delivered",
      value: delivered.length.toString(),
      icon: CheckCircle2,
    },
    {
      label: "Estimated Spend",
      value: formatCurrency(spend),
      icon: Wallet,
    },
  ];

  return (
    <div className="min-w-0 space-y-7    text-[#091526] sm:space-y-8">
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Here is what is happening with your shipments today."
        actions={
          <Button
            to="/dashboard/packages/new"
            variant="gold"
            className="w-full  text-black justify-center shadow-sm sm:w-auto">
            <Package className="h-4 w-4" />
            Create Package
          </Button>
        }
      />

      {/* Shipment Overview */}
      <section>
        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => {
            const Icon = stat.icon;

            return (
              <Card
                key={stat.label}
                className="min-w-0 overflow-hidden rounded-2xl border border-[#243B60] bg-[#091526] p-5 text-white shadow-md transition duration-200 hover:-translate-y-1 hover:border-[#C6A15B] hover:shadow-lg sm:p-6">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-100 sm:text-sm">
                      {stat.label}
                    </p>

                    <h2 className="mt-3 break-words font-display text-2xl font-extrabold text-white sm:text-3xl">
                      {stat.value}
                    </h2>
                  </div>

                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15 text-[#E2BD78]">
                    <Icon className="h-6 w-6" />
                  </div>
                </div>

                <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div className="h-full w-1/3 rounded-full bg-[#C6A15B]" />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Main Dashboard */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-3">
        {/* Recent Shipments */}
        <Card className="min-w-0 overflow-hidden rounded-2xl border border-[#243B60]  bg-[#091526] p-4 text-white shadow-md sm:p-6 xl:col-span-2">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Recent Shipments
              </h2>

              <p className="mt-1 text-sm text-blue-100">
                Keep track of your latest shipments.
              </p>
            </div>

            <Link
              to="/dashboard/packages"
              className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#E2BD78] transition hover:text-white">
              View all shipments
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {/* Mobile Shipment Cards */}
          <div className="space-y-4 md:hidden">
            {recentShipments.map((pkg) => (
              <div
                key={pkg.id}
                className="rounded-xl border border-white/15 bg-[#172F52] p-4 transition hover:border-[#C6A15B]">
                <div className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="break-all font-mono text-xs font-bold text-[#E2BD78] hover:underline">
                        {pkg.trackingNumber}
                      </Link>

                      <p className="mt-2 text-sm font-bold text-white">
                        {pkg.origin.split(",")[0]}
                        <span className="mx-2 text-[#E2BD78]">→</span>
                        {pkg.destination.split(",")[0]}
                      </p>
                    </div>

                    <StatusBadge status={pkg.status} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 border-t border-white/10 pt-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                        Shipping Method
                      </p>

                      <p className="mt-1 text-xs font-semibold capitalize text-white">
                        {pkg.method} Freight
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                        Estimated Delivery
                      </p>

                      <p className="mt-1 text-xs font-semibold text-white">
                        {pkg.estimatedDelivery
                          ? formatDate(pkg.estimatedDelivery)
                          : "Not available"}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/dashboard/packages/${pkg.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-4 py-3 text-xs font-bold text-[#102442] transition hover:bg-[#D9B875]">
                    Track Shipment
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}

            {recentShipments.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/20 bg-[#172F52] px-5 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                  <Package className="h-7 w-7 text-[#E2BD78]" />
                </div>

                <h3 className="mt-4 text-base font-bold text-white">
                  No shipments yet
                </h3>

                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-blue-100">
                  Your shipments will appear here once you create your first
                  package or an administrator creates one for your account.
                </p>

                <Link
                  to="/dashboard/packages/new"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#E2BD78] hover:underline">
                  Create your first package
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>

          {/* Desktop and Tablet Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[650px] border-collapse text-left">
              <thead>
                <tr className="border-b border-white/15 bg-[#1A3459]">
                  {[
                    "Tracking",
                    "Route",
                    "Method",
                    "Status",
                    "Est. Delivery",
                    "",
                  ].map((heading) => (
                    <th
                      key={heading}
                      className="whitespace-nowrap px-3 py-4 text-[11px] font-bold uppercase tracking-wider text-blue-100">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {recentShipments.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="border-b border-white/10 transition hover:bg-[#1A3459]">
                    <td className="whitespace-nowrap px-3 py-5">
                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="font-mono text-xs font-bold text-[#E2BD78] hover:underline">
                        {pkg.trackingNumber}
                      </Link>
                    </td>

                    <td className="px-3 py-5">
                      <span className="text-sm font-semibold text-white">
                        {pkg.origin.split(",")[0]}
                        <span className="mx-1 text-[#E2BD78]">→</span>
                        {pkg.destination.split(",")[0]}
                      </span>
                    </td>

                    <td className="px-3 py-5">
                      <span className="text-sm font-medium capitalize text-blue-100">
                        {pkg.method}
                      </span>
                    </td>

                    <td className="px-3 py-5">
                      <StatusBadge status={pkg.status} />
                    </td>

                    <td className="whitespace-nowrap px-3 py-5">
                      <span className="text-sm font-medium text-blue-100">
                        {pkg.estimatedDelivery
                          ? formatDate(pkg.estimatedDelivery)
                          : "Not available"}
                      </span>
                    </td>

                    <td className="px-3 py-5 text-right">
                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap text-sm font-bold text-white transition hover:text-[#E2BD78]">
                        View
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {recentShipments.length === 0 && (
              <div className="px-4 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                  <Package className="h-7 w-7 text-blue-200" />
                </div>

                <h3 className="mt-4 font-bold text-white">No shipments yet</h3>

                <p className="mt-2 text-sm text-blue-100">
                  Packages created for your account will appear here.
                </p>

                <Link
                  to="/dashboard/packages/new"
                  className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#E2BD78] hover:underline">
                  Create Package
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </Card>

        {/* Right Sidebar */}
        <div className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-1">
          {/* Next Delivery */}
          <Card className="min-w-0 rounded-2xl border border-[#243B60] bg-[#102442] p-5 text-white shadow-md sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Next Delivery
                </h2>

                <p className="mt-1 text-xs text-blue-100">
                  Your upcoming shipment.
                </p>
              </div>

              <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15">
                <CalendarDays className="h-5 w-5 text-[#E2BD78]" />
              </div>
            </div>

            {nextDelivery ? (
              <div className="mt-6">
                <p className="break-all font-mono text-sm font-bold text-[#E2BD78]">
                  {nextDelivery.trackingNumber}
                </p>

                <div className="mt-4 flex items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E2BD78]" />

                  <p className="text-sm font-semibold leading-relaxed text-white">
                    {nextDelivery.origin.split(",")[0]}
                    <span className="mx-1 text-[#E2BD78]">→</span>
                    {nextDelivery.destination.split(",")[0]}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-4">
                  <StatusBadge status={nextDelivery.status} />

                  <span className="flex items-center gap-1.5 text-xs font-semibold text-blue-100">
                    <Clock className="h-4 w-4 text-[#E2BD78]" />
                    {formatDate(nextDelivery.estimatedDelivery)}
                  </span>
                </div>

                <Link
                  to={`/dashboard/packages/${nextDelivery.id}`}
                  className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg border border-white/20 bg-[#1A3459] px-4 py-3 text-sm font-bold text-white transition hover:border-[#C6A15B] hover:bg-[#24436D]">
                  View Shipment
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : (
              <div className="mt-5 rounded-xl border border-white/10 bg-[#172F52] p-6 text-center">
                <PackageCheck className="mx-auto h-9 w-9 text-blue-200" />

                <p className="mt-3 text-sm font-bold text-white">
                  No upcoming deliveries
                </p>

                <p className="mt-1 text-xs leading-relaxed text-blue-100">
                  You currently have no active shipments.
                </p>
              </div>
            )}
          </Card>

          {/* Shipment Summary */}
          <Card className="min-w-0 rounded-2xl border border-[#243B60] bg-[#102442] p-5 text-white shadow-md sm:p-6">
            <h2 className="font-display text-lg font-bold text-white">
              Shipment Summary
            </h2>

            <p className="mt-1 text-xs text-blue-100">
              Overview of your shipment activity.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-100">
                    Active Shipments
                  </span>

                  <span className="text-sm font-bold text-[#E2BD78]">
                    {active.length}
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#C6A15B] transition-all duration-500"
                    style={{
                      width: `${
                        mine.length ? (active.length / mine.length) * 100 : 0
                      }%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-blue-100">
                    Delivered
                  </span>

                  <span className="text-sm font-bold text-emerald-300">
                    {delivered.length}
                  </span>
                </div>

                <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                    style={{
                      width: `${
                        mine.length ? (delivered.length / mine.length) * 100 : 0
                      }%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
              <span className="text-xs font-semibold text-blue-100">
                Total Shipments
              </span>

              <span className="text-sm font-extrabold text-white">
                {mine.length}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* Support Section */}
      <Card className="overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-amber-50">
              <Package className="h-6 w-6 text-amber-700" />
            </div>

            <div className="max-w-xl">
              <h2 className="font-display text-xl font-bold text-navy-900 sm:text-2xl">
                Need help with your shipment?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Our support team is available to help with tracking, delivery
                questions and shipment enquiries.
              </p>
            </div>
          </div>

          <Button
            to="/dashboard/messages"
            variant="gold"
            className="w-full justify-center shadow-sm sm:w-auto">
            Open Support Chat
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
