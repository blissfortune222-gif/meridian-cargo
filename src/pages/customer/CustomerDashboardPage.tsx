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
  Headset,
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

  // Only show packages belonging to the signed-in customer.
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

  // Keep ownership diagnostics while debugging customer shipments.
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
      description: "All your packages",
    },
    {
      label: "Active Shipments",
      value: active.length.toString(),
      icon: Truck,
      description: "Currently in progress",
    },
    {
      label: "Delivered",
      value: delivered.length.toString(),
      icon: CheckCircle2,
      description: "Successfully delivered",
    },
    {
      label: "Estimated Spend",
      value: formatCurrency(spend),
      icon: Wallet,
      description: "Excluding cancelled shipments",
    },
  ];

  const shortLocation = (location: string) =>
    location?.split(",")[0]?.trim() || "Not available";

  return (
    <div className="min-w-0 space-y-6 text-[#102442] sm:space-y-8">
      {/* HEADER */}
      <PageHeader
        title={`Welcome back, ${firstName}`}
        subtitle="Here is what is happening with your shipments today."
        actions={
          <Button
            to="/dashboard/packages/new"
            variant="gold"
            className="w-full justify-center text-black shadow-md sm:w-auto">
            <Package className="h-4 w-4" />
            Create Package
          </Button>
        }
      />

      {/* SHIPMENT OVERVIEW */}
      <section>
        <div className="mb-4 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#102442]">
              Shipment Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              A quick look at your shipping activity.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 min-[420px]:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => {
            const Icon = stat.icon;

            return (
              <Card
                key={stat.label}
                className={`group min-w-0 overflow-hidden rounded-2xl border border-[#263F64] p-5 text-white shadow-lg transition duration-200 hover:-translate-y-1 hover:border-[#C6A15B] hover:shadow-xl sm:p-6 ${
                  index % 2 === 0 ? "bg-[#091A32]" : "bg-[#102442]"
                }`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-blue-100 sm:text-sm">
                      {stat.label}
                    </p>

                    <h3 className="mt-3 break-words font-display text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
                      {stat.value}
                    </h3>

                    <p className="mt-2 text-[11px] leading-relaxed text-blue-200 sm:text-xs">
                      {stat.description}
                    </p>
                  </div>

                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15 text-[#E2BD78] transition group-hover:bg-[#C6A15B]/25 sm:h-12 sm:w-12">
                    <Icon className="h-5 w-5 sm:h-6 sm:w-6" />
                  </div>
                </div>

                <div className="mt-5 h-1 w-full overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#C6A15B] transition-all duration-500"
                    style={{
                      width: `${
                        index === 0
                          ? mine.length
                            ? 100
                            : 0
                          : index === 1
                            ? mine.length
                              ? (active.length / mine.length) * 100
                              : 0
                            : index === 2
                              ? mine.length
                                ? (delivered.length / mine.length) * 100
                                : 0
                              : 100
                      }%`,
                    }}
                  />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* MAIN DASHBOARD */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-3">
        {/* RECENT SHIPMENTS */}
        <Card className="min-w-0 overflow-hidden rounded-2xl border border-[#263F64] bg-[#091A32] p-4 text-white shadow-lg sm:p-6 xl:col-span-2">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Recent Shipments
              </h2>

              <p className="mt-1 text-sm text-blue-200">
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

          {/* MOBILE AND TABLET SHIPMENT CARDS */}
          <div className="space-y-4 lg:hidden">
            {recentShipments.map((pkg) => (
              <div
                key={pkg.id}
                className="min-w-0 rounded-xl border border-[#365078] bg-[#142B4B] p-4 transition hover:border-[#C6A15B] sm:p-5">
                <div className="flex min-w-0 flex-col gap-4">
                  <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                        Tracking Number
                      </p>

                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="break-all font-mono text-xs font-bold text-[#E2BD78] hover:underline sm:text-sm">
                        {pkg.trackingNumber}
                      </Link>
                    </div>

                    <div className="w-fit">
                      <StatusBadge status={pkg.status} />
                    </div>
                  </div>

                  <div className="rounded-lg border border-white/10 bg-[#0D203B] p-3">
                    <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Shipment Route
                    </p>

                    <div className="flex min-w-0 items-center gap-2">
                      <MapPin className="h-4 w-4 shrink-0 text-[#E2BD78]" />

                      <p className="min-w-0 break-words text-sm font-semibold text-white">
                        {shortLocation(pkg.origin)}
                      </p>

                      <ArrowRight className="h-4 w-4 shrink-0 text-[#E2BD78]" />

                      <p className="min-w-0 break-words text-sm font-semibold text-white">
                        {shortLocation(pkg.destination)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                        Shipping Method
                      </p>

                      <p className="mt-1 break-words text-xs font-semibold capitalize text-white sm:text-sm">
                        {pkg.method} Freight
                      </p>
                    </div>

                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                        Estimated Delivery
                      </p>

                      <p className="mt-1 break-words text-xs font-semibold text-white sm:text-sm">
                        {pkg.estimatedDelivery
                          ? formatDate(pkg.estimatedDelivery)
                          : "Not available"}
                      </p>
                    </div>
                  </div>

                  <Link
                    to={`/dashboard/packages/${pkg.id}`}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-4 py-3 text-xs font-bold text-[#102442] transition hover:bg-[#D9B875] sm:text-sm">
                    Track Shipment
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}

            {recentShipments.length === 0 && (
              <div className="rounded-xl border border-dashed border-white/20 bg-[#142B4B] px-5 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                  <Package className="h-7 w-7 text-[#E2BD78]" />
                </div>

                <h3 className="mt-4 text-base font-bold text-white">
                  No shipments yet
                </h3>

                <p className="mx-auto mt-2 max-w-xs text-sm leading-relaxed text-blue-200">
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

          {/* DESKTOP TABLE */}
          <div className="hidden overflow-x-auto rounded-xl border border-[#365078] lg:block">
            <table className="w-full min-w-[680px] border-collapse text-left">
              <thead>
                <tr className="bg-[#1A3459]">
                  {[
                    "Tracking",
                    "Route",
                    "Method",
                    "Status",
                    "Est. Delivery",
                    "",
                  ].map((heading, index) => (
                    <th
                      key={`${heading}-${index}`}
                      className="whitespace-nowrap border-b border-white/10 px-3 py-4 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                      {heading}
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody>
                {recentShipments.map((pkg) => (
                  <tr
                    key={pkg.id}
                    className="border-b border-white/10 bg-[#102442] transition last:border-0 hover:bg-[#1A3459]">
                    <td className="max-w-[150px] px-3 py-5">
                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="break-all font-mono text-xs font-bold text-[#E2BD78] hover:underline">
                        {pkg.trackingNumber}
                      </Link>
                    </td>

                    <td className="px-3 py-5">
                      <div className="flex min-w-[160px] items-center gap-1 text-xs font-semibold text-white">
                        <span className="max-w-[85px] truncate">
                          {shortLocation(pkg.origin)}
                        </span>

                        <ArrowRight className="h-3 w-3 shrink-0 text-[#E2BD78]" />

                        <span className="max-w-[85px] truncate">
                          {shortLocation(pkg.destination)}
                        </span>
                      </div>
                    </td>

                    <td className="px-3 py-5">
                      <span className="whitespace-nowrap text-xs font-medium capitalize text-blue-100">
                        {pkg.method} Freight
                      </span>
                    </td>

                    <td className="px-3 py-5">
                      <StatusBadge status={pkg.status} />
                    </td>

                    <td className="whitespace-nowrap px-3 py-5">
                      <span className="text-xs font-medium text-blue-100">
                        {pkg.estimatedDelivery
                          ? formatDate(pkg.estimatedDelivery)
                          : "Not available"}
                      </span>
                    </td>

                    <td className="px-3 py-5 text-right">
                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="inline-flex items-center gap-1 whitespace-nowrap text-xs font-bold text-white transition hover:text-[#E2BD78]">
                        View
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {recentShipments.length === 0 && (
              <div className="bg-[#102442] px-4 py-12 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                  <Package className="h-7 w-7 text-[#E2BD78]" />
                </div>

                <h3 className="mt-4 font-bold text-white">No shipments yet</h3>

                <p className="mt-2 text-sm text-blue-200">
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

        {/* RIGHT SIDEBAR */}
        <div className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-1">
          {/* NEXT DELIVERY */}
          <Card className="min-w-0 rounded-2xl border border-[#263F64] bg-[#102442] p-5 text-white shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Next Delivery
                </h2>

                <p className="mt-1 text-xs text-blue-200">
                  Your upcoming shipment.
                </p>
              </div>

              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15">
                <CalendarDays className="h-5 w-5 text-[#E2BD78]" />
              </div>
            </div>

            {nextDelivery ? (
              <div className="mt-6">
                <p className="break-all font-mono text-sm font-bold text-[#E2BD78]">
                  {nextDelivery.trackingNumber}
                </p>

                <div className="mt-4 flex min-w-0 items-start gap-2">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E2BD78]" />

                  <p className="min-w-0 break-words text-sm font-semibold leading-relaxed text-white">
                    {shortLocation(nextDelivery.origin)}
                    <span className="mx-1 text-[#E2BD78]">→</span>
                    {shortLocation(nextDelivery.destination)}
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
                <PackageCheck className="mx-auto h-9 w-9 text-[#E2BD78]" />

                <p className="mt-3 text-sm font-bold text-white">
                  No upcoming deliveries
                </p>

                <p className="mt-1 text-xs leading-relaxed text-blue-200">
                  You currently have no active shipments.
                </p>
              </div>
            )}
          </Card>

          {/* SHIPMENT SUMMARY */}
          <Card className="min-w-0 rounded-2xl border border-[#263F64] bg-[#102442] p-5 text-white shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Shipment Summary
                </h2>

                <p className="mt-1 text-xs text-blue-200">
                  Overview of your shipment activity.
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
                <Package className="h-5 w-5 text-[#E2BD78]" />
              </div>
            </div>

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

            <div className="mt-4 flex items-center justify-between rounded-lg bg-[#091A32] px-4 py-3">
              <span className="text-xs font-semibold text-blue-200">
                Estimated Spend
              </span>

              <span className="text-sm font-bold text-[#E2BD78]">
                {formatCurrency(spend)}
              </span>
            </div>
          </Card>
        </div>
      </div>

      {/* SUPPORT SECTION */}
      <Card className="overflow-hidden rounded-2xl border border-[#263F64] bg-[#091A32] p-5 text-white shadow-lg sm:p-7">
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15">
              <Headset className="h-6 w-6 text-[#E2BD78]" />
            </div>

            <div className="max-w-xl min-w-0">
              <h2 className="font-display text-xl font-bold text-white sm:text-2xl">
                Need help with your shipment?
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-blue-200">
                Our support team is available to help with tracking, delivery
                questions and shipment enquiries.
              </p>
            </div>
          </div>

          <Button
            to="/dashboard/messages"
            variant="gold"
            className="w-full shrink-0 justify-center text-black shadow-md sm:w-auto">
            Open Support Chat
            <ArrowRight className="h-4 w-4" />
          </Button>
        </div>
      </Card>
    </div>
  );
}
