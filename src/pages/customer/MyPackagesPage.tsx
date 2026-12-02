import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Search,
  Plus,
  ArrowRight,
  SlidersHorizontal,
  Package,
  Eye,
  MapPin,
  CalendarDays,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";

import { usePackages } from "@/contexts/PackageContext";
import { useAuth } from "@/contexts/AuthContext";

import { formatCurrency, formatDate } from "@/utils/format";

import type { CargoPackage, PackageStatus } from "@/types";

const STATUSES: PackageStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "In Transit",
  "Arrived",
  "Delivered",
  "Cancelled",
];

function getCustomerId(customerId: unknown): string {
  if (!customerId) return "";

  if (typeof customerId === "object") {
    const customer = customerId as {
      id?: string;
      _id?: string;
    };

    return String(customer.id ?? customer._id ?? "");
  }

  return String(customerId);
}

export default function MyPackagesPage() {
  const { packages } = usePackages();
  const { user } = useAuth();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const customerId = user?.id ? String(user.id) : "";
  const customerEmail = user?.email?.toLowerCase() ?? "";

  // Only show packages belonging to the logged-in customer.
  const mine = useMemo(() => {
    if (!user) return [];

    return packages.filter((pkg) => {
      const packageCustomerId = getCustomerId(pkg.customerId);
      const senderEmail = String(pkg.senderEmail ?? "").toLowerCase();

      const matchesId = Boolean(customerId) && packageCustomerId === customerId;

      const matchesEmail =
        Boolean(customerEmail) && senderEmail === customerEmail;

      return matchesId || matchesEmail;
    });
  }, [packages, user, customerId, customerEmail]);

  // Search and status filtering.
  const filteredPackages = useMemo(() => {
    const query = search.trim().toLowerCase();

    return [...mine]
      .filter((pkg) => {
        const matchesSearch =
          !query ||
          String(pkg.trackingNumber ?? "")
            .toLowerCase()
            .includes(query) ||
          String(pkg.origin ?? "")
            .toLowerCase()
            .includes(query) ||
          String(pkg.destination ?? "")
            .toLowerCase()
            .includes(query) ||
          String(pkg.receiverName ?? "")
            .toLowerCase()
            .includes(query) ||
          String(pkg.method ?? "")
            .toLowerCase()
            .includes(query);

        const matchesStatus =
          statusFilter === "All" || pkg.status === statusFilter;

        return matchesSearch && matchesStatus;
      })
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      );
  }, [mine, search, statusFilter]);

  const activeCount = mine.filter(
    (pkg) => !["Delivered", "Cancelled"].includes(pkg.status),
  ).length;

  const deliveredCount = mine.filter(
    (pkg) => pkg.status === "Delivered",
  ).length;

  const cancelledCount = mine.filter(
    (pkg) => pkg.status === "Cancelled",
  ).length;

  return (
    <div className="min-w-0 space-y-7 text-[#091526] sm:space-y-8">
      <PageHeader
        title="My Packages"
        subtitle="View, search and track all your shipments in one place."
        actions={
          <Button
            to="/dashboard/packages/new"
            variant="gold"
            className="w-full justify-center text-black shadow-sm sm:w-auto">
            <Plus className="h-4 w-4" />
            Create Package
          </Button>
        }
      />

      {/* Search and Filters */}
      <section className="rounded-2xl border border-gray-300 bg-[#FFFFFF] p-4 shadow-sm sm:p-5">
        <div className="mb-4 flex items-center gap-2">
          <SlidersHorizontal className="h-5 w-5 text-[#A77B2D]" />

          <h2 className="font-display text-base font-bold text-[#091526]">
            Search and Filter Packages
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_230px]">
          <div>
            <label
              htmlFor="package-search"
              className="mb-2 block text-sm font-bold text-[#102442]">
              Search Packages
            </label>

            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

              <input
                id="package-search"
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search tracking number, route or receiver..."
                className="h-12 w-full rounded-xl border border-slate-300 bg-white pl-10 pr-4 text-sm font-medium text-[#102442] outline-none transition placeholder:text-slate-500 focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="package-status"
              className="mb-2 block text-sm font-bold text-[#102442]">
              Shipment Status
            </label>

            <select
              id="package-status"
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm font-semibold text-[#102442] outline-none transition focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/20">
              <option value="All">All Statuses</option>

              {STATUSES.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-4">
          <p className="text-sm font-medium text-slate-600">
            Showing{" "}
            <span className="font-bold text-[#102442]">
              {filteredPackages.length}
            </span>{" "}
            of <span className="font-bold text-[#102442]">{mine.length}</span>{" "}
            packages
          </p>

          {(search || statusFilter !== "All") && (
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setStatusFilter("All");
              }}
              className="text-sm font-bold text-[#A77B2D] transition hover:text-[#102442]">
              Clear filters
            </button>
          )}
        </div>
      </section>

      {/* Packages Table */}
      <section className="min-w-0 overflow-hidden rounded-2xl border border-[#243B60] bg-[#091526] p-4 text-white shadow-md sm:p-6">
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-white">
              All Packages
            </h2>

            <p className="mt-1 text-sm text-blue-100">
              Manage and track your shipment activity.
            </p>
          </div>

          <Link
            to="/dashboard/packages/new"
            className="inline-flex w-fit items-center gap-2 text-sm font-bold text-[#E2BD78] transition hover:text-white">
            Create new package
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {/* Mobile Package Cards */}
        <div className="space-y-4 md:hidden">
          {filteredPackages.map((pkg) => (
            <div
              key={pkg.id}
              className="rounded-xl border border-white/15 bg-[#172F52] p-4 transition hover:border-[#C6A15B]">
              <div className="flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Tracking Number
                    </p>

                    <Link
                      to={`/dashboard/packages/${pkg.id}`}
                      className="mt-1 block break-all font-mono text-xs font-bold text-[#E2BD78] hover:underline">
                      {pkg.trackingNumber}
                    </Link>
                  </div>

                  <StatusBadge status={pkg.status} />
                </div>

                <div className="border-t border-white/10 pt-3">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                    Shipping Route
                  </p>

                  <p className="mt-2 text-sm font-bold leading-relaxed text-white">
                    {pkg.origin?.split(",")[0] || "Not available"}

                    <span className="mx-2 text-[#E2BD78]">→</span>

                    {pkg.destination?.split(",")[0] || "Not available"}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-3">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Method
                    </p>

                    <p className="mt-1 text-xs font-semibold capitalize text-white">
                      {pkg.method} Freight
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Receiver
                    </p>

                    <p className="mt-1 break-words text-xs font-semibold text-white">
                      {pkg.receiverName || "Not available"}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Estimated Cost
                    </p>

                    <p className="mt-1 text-xs font-bold text-white">
                      {formatCurrency(Number(pkg.estimatedCost) || 0)}
                    </p>
                  </div>

                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                      Est. Delivery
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
                  <Eye className="h-4 w-4" />
                  View Package
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop and Tablet Table */}
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full min-w-[950px] border-collapse text-left">
            <thead>
              <tr className="border-b border-white/15 bg-[#1A3459]">
                {[
                  "Tracking",
                  "Route",
                  "Method",
                  "Receiver",
                  "Cost",
                  "Est. Delivery",
                  "Status",
                  "",
                ].map((heading, index) => (
                  <th
                    key={`${heading}-${index}`}
                    className="whitespace-nowrap px-3 py-4 text-[11px] font-bold uppercase tracking-wider text-blue-100">
                    {heading}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filteredPackages.map((pkg) => (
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
                      {pkg.origin?.split(",")[0] || "Not available"}

                      <span className="mx-1 text-[#E2BD78]">→</span>

                      {pkg.destination?.split(",")[0] || "Not available"}
                    </span>
                  </td>

                  <td className="px-3 py-5">
                    <span className="text-sm font-medium capitalize text-blue-100">
                      {pkg.method} Freight
                    </span>
                  </td>

                  <td className="px-3 py-5">
                    <span className="text-sm font-medium text-white">
                      {pkg.receiverName || "Not available"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-5">
                    <span className="text-sm font-bold text-white">
                      {formatCurrency(Number(pkg.estimatedCost) || 0)}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-5">
                    <span className="text-sm font-medium text-blue-100">
                      {pkg.estimatedDelivery
                        ? formatDate(pkg.estimatedDelivery)
                        : "Not available"}
                    </span>
                  </td>

                  <td className="whitespace-nowrap px-3 py-5">
                    <StatusBadge status={pkg.status} />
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
        </div>

        {/* Empty State */}
        {filteredPackages.length === 0 && (
          <div className="px-4 py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
              <Package className="h-7 w-7 text-[#E2BD78]" />
            </div>

            <h3 className="mt-4 font-bold text-white">
              {mine.length === 0 ? "No packages yet" : "No matching packages"}
            </h3>

            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-blue-100">
              {mine.length === 0
                ? "Packages created for your account will appear here."
                : "Try changing your search or status filter to find your package."}
            </p>

            {mine.length === 0 && (
              <Link
                to="/dashboard/packages/new"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#E2BD78] hover:underline">
                Create your first package
                <ArrowRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </section>
    </div>
  );
}
