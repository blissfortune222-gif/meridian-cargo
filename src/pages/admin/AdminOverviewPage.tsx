import { useMemo } from "react";
import { Link } from "react-router-dom";

import {
  Package,
  Users,
  DollarSign,
  TrendingUp,
  ArrowRight,
  Plane,
  Ship,
  Eye,
  PackageOpen,
  MapPin,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";

import { usePackages } from "@/contexts/PackageContext";
import { USERS } from "@/data/mockData";
import { formatCurrency, formatDate } from "@/utils/format";
import type { CargoPackage } from "@/types";

type PackageWithCustomer = CargoPackage & {
  customerName?: string;
  senderName?: string;
};

function normalizeStatus(status: string) {
  return status.toLowerCase().replace(/[_-]/g, " ");
}

function getStatusStyle(status: string) {
  switch (normalizeStatus(status)) {
    case "pending":
      return "border-amber-500/30 bg-amber-500/15 text-amber-300";

    case "confirmed":
      return "border-blue-500/30 bg-blue-500/15 text-blue-300";

    case "processing":
      return "border-purple-500/30 bg-purple-500/15 text-purple-300";

    case "in transit":
      return "border-cyan-500/30 bg-cyan-500/15 text-cyan-300";

    case "arrived":
      return "border-indigo-500/30 bg-indigo-500/15 text-indigo-300";

    case "delivered":
      return "border-emerald-500/30 bg-emerald-500/15 text-emerald-300";

    case "cancelled":
      return "border-red-500/30 bg-red-500/15 text-red-300";

    default:
      return "border-gray-500/30 bg-gray-500/15 text-gray-300";
  }
}

function getMethodStyle(method: string) {
  return method.toLowerCase() === "air"
    ? "bg-sky-500/15 text-sky-300"
    : "bg-indigo-500/15 text-indigo-300";
}

function shortLocation(location: string) {
  return location?.split(",")[0]?.trim() || "Not available";
}

export default function AdminOverviewPage() {
  const { packages } = usePackages();

  const totalPackages = packages.length;

  const revenue = useMemo(
    () =>
      packages
        .filter((p) => normalizeStatus(p.status) !== "cancelled")
        .reduce((sum, p) => sum + (Number(p.estimatedCost) || 0), 0),
    [packages],
  );

  const active = useMemo(
    () =>
      packages.filter((p) => {
        const status = normalizeStatus(p.status);
        return !["delivered", "cancelled"].includes(status);
      }).length,
    [packages],
  );

  const customerCount = useMemo(
    () => new Set(packages.map((p) => p.customerId).filter(Boolean)).size,
    [packages],
  );

  const recent = useMemo(
    () =>
      [...packages]
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
        )
        .slice(0, 6),
    [packages],
  );

  const byStatus = useMemo(() => {
    const counts = new Map<string, number>();

    packages.forEach((p) => {
      const status = normalizeStatus(p.status);
      const label = status.replace(/\b\w/g, (letter) => letter.toUpperCase());

      counts.set(label, (counts.get(label) ?? 0) + 1);
    });

    return [...counts.entries()].sort((a, b) => b[1] - a[1]);
  }, [packages]);

  const fleet = [
    {
      key: "air",
      label: "Air Freight",
      icon: Plane,
      color: "bg-sky-400",
      text: "text-sky-300",
    },
    {
      key: "sea",
      label: "Sea Freight",
      icon: Ship,
      color: "bg-indigo-400",
      text: "text-indigo-300",
    },
  ];

  const stats = [
    {
      label: "Total Shipments",
      value: String(totalPackages),
      description: "All registered packages",
      icon: Package,
    },
    {
      label: "Active Shipments",
      value: String(active),
      description: "Currently in progress",
      icon: TrendingUp,
    },
    {
      label: "Estimated Revenue",
      value: formatCurrency(revenue),
      description: "Excluding cancelled packages",
      icon: DollarSign,
    },
    {
      label: "Customers",
      value: String(customerCount),
      description: "Customers with shipments",
      icon: Users,
    },
  ];

  const getCustomerName = (pkg: CargoPackage) => {
    const record = pkg as PackageWithCustomer;

    return (
      record.customerName ||
      USERS.find((u) => String(u.id) === String(pkg.customerId))?.name ||
      record.senderName ||
      "Customer"
    );
  };

  return (
    <div className="min-w-0 space-y-6 text-[#102442] sm:space-y-8">
      {/* PAGE HEADER */}
      <PageHeader
        title="Operations Overview"
        subtitle="Live snapshot of shipments, revenue and customers."
        actions={
          <Button
            to="/admin/packages/new"
            variant="gold"
            className="w-full justify-center text-black shadow-md sm:w-auto">
            <Package className="h-4 w-4" />
            Create Package
          </Button>
        }
      />

      {/* STATISTICS */}
      <section>
        <div className="mb-4">
          <h2 className="font-display text-lg font-bold text-[#102442]">
            Business Overview
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Monitor your cargo operations at a glance.
          </p>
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
                  <div className="h-full w-1/3 rounded-full bg-[#C6A15B]" />
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* MAIN DASHBOARD */}
      <div className="grid min-w-0 grid-cols-1 items-start gap-6 xl:grid-cols-3">
        {/* LATEST SHIPMENTS */}
        <Card className="min-w-0 overflow-hidden rounded-2xl border border-[#263F64] bg-[#091A32] p-4 text-white shadow-lg sm:p-6 xl:col-span-2">
          <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Latest Shipments
              </h2>

              <p className="mt-1 text-sm text-blue-200">
                Recently created cargo packages.
              </p>
            </div>

            <Link
              to="/admin/packages"
              className="inline-flex w-fit shrink-0 items-center gap-2 text-sm font-bold text-[#E2BD78] transition hover:text-white">
              Manage all
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-white/20 bg-[#142B4B] px-5 py-14 text-center">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10">
                <PackageOpen className="h-8 w-8 text-[#E2BD78]" />
              </div>

              <h3 className="font-semibold text-white">No shipments yet</h3>

              <p className="mt-2 text-sm text-blue-200">
                Create your first package to see it here.
              </p>

              <Button to="/admin/packages/new" variant="gold" className="mt-5">
                <Package className="h-4 w-4" />
                Create Package
              </Button>
            </div>
          ) : (
            <>
              {/* MOBILE AND TABLET CARDS */}
              <div className="space-y-4 lg:hidden">
                {recent.map((p) => (
                  <div
                    key={p.id}
                    className="min-w-0 rounded-xl border border-[#365078] bg-[#142B4B] p-4 transition hover:border-[#C6A15B] sm:p-5">
                    <div className="flex min-w-0 flex-col gap-4">
                      <div className="flex min-w-0 flex-col justify-between gap-3 sm:flex-row sm:items-start">
                        <div className="min-w-0">
                          <p className="mb-1 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                            Tracking Number
                          </p>

                          <Link
                            to={`/admin/packages/${p.id}`}
                            className="break-all font-mono text-xs font-bold text-[#E2BD78] hover:underline sm:text-sm">
                            {p.trackingNumber}
                          </Link>
                        </div>

                        <span
                          className={`inline-flex w-fit whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                            p.status,
                          )}`}>
                          {normalizeStatus(p.status)}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                            Customer
                          </p>

                          <p className="mt-1 break-words text-sm font-semibold text-white">
                            {getCustomerName(p)}
                          </p>
                        </div>

                        <div className="min-w-0">
                          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                            Method
                          </p>

                          <span
                            className={`mt-1 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${getMethodStyle(
                              p.method,
                            )}`}>
                            {p.method.toLowerCase() === "air" ? (
                              <Plane className="h-3.5 w-3.5" />
                            ) : (
                              <Ship className="h-3.5 w-3.5" />
                            )}
                            {p.method.toUpperCase()} FREIGHT
                          </span>
                        </div>
                      </div>

                      <div className="rounded-lg border border-white/10 bg-[#0D203B] p-3">
                        <p className="mb-2 text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          Shipment Route
                        </p>

                        <div className="flex min-w-0 items-center gap-2">
                          <MapPin className="h-4 w-4 shrink-0 text-[#E2BD78]" />

                          <span className="min-w-0 break-words text-sm font-semibold text-white">
                            {shortLocation(p.origin)}
                          </span>

                          <ArrowRight className="h-4 w-4 shrink-0 text-[#E2BD78]" />

                          <span className="min-w-0 break-words text-sm font-semibold text-white">
                            {shortLocation(p.destination)}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                            Estimated Delivery
                          </p>

                          <p className="mt-1 text-xs font-semibold text-white">
                            {p.estimatedDelivery
                              ? formatDate(p.estimatedDelivery)
                              : "Not available"}
                          </p>
                        </div>

                        <Link
                          to={`/admin/packages/${p.id}`}
                          className="inline-flex items-center gap-2 rounded-lg bg-[#C6A15B] px-4 py-2.5 text-xs font-bold text-[#102442] transition hover:bg-[#D9B875]">
                          View Package
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* DESKTOP TABLE */}
              <div className="hidden overflow-x-auto rounded-xl border border-[#365078] lg:block">
                <table className="w-full min-w-[760px] border-collapse text-left">
                  <thead>
                    <tr className="bg-[#1A3459]">
                      {[
                        "Tracking",
                        "Customer",
                        "Route",
                        "Method",
                        "Delivery",
                        "Status",
                        "View",
                      ].map((heading) => (
                        <th
                          key={heading}
                          className="whitespace-nowrap border-b border-white/10 px-3 py-4 text-[10px] font-bold uppercase tracking-wider text-blue-100">
                          {heading}
                        </th>
                      ))}
                    </tr>
                  </thead>

                  <tbody>
                    {recent.map((p) => (
                      <tr
                        key={p.id}
                        className="border-b border-white/10 bg-[#102442] transition last:border-0 hover:bg-[#1A3459]">
                        <td className="max-w-[140px] px-3 py-5">
                          <Link
                            to={`/admin/packages/${p.id}`}
                            className="break-all font-mono text-xs font-bold text-[#E2BD78] hover:underline">
                            {p.trackingNumber}
                          </Link>
                        </td>

                        <td className="max-w-[130px] px-3 py-5">
                          <span className="break-words text-sm font-medium text-white">
                            {getCustomerName(p)}
                          </span>
                        </td>

                        <td className="px-3 py-5">
                          <div className="min-w-[130px]">
                            <p className="text-xs font-semibold text-white">
                              {shortLocation(p.origin)}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-blue-200">
                              <ArrowRight className="h-3 w-3 text-[#E2BD78]" />
                              {shortLocation(p.destination)}
                            </p>
                          </div>
                        </td>

                        <td className="px-3 py-5">
                          <span
                            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-semibold ${getMethodStyle(
                              p.method,
                            )}`}>
                            {p.method.toLowerCase() === "air" ? (
                              <Plane className="h-3.5 w-3.5" />
                            ) : (
                              <Ship className="h-3.5 w-3.5" />
                            )}
                            {p.method.toUpperCase()}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-3 py-5 text-xs text-blue-100">
                          {p.estimatedDelivery
                            ? formatDate(p.estimatedDelivery)
                            : "Not available"}
                        </td>

                        <td className="px-3 py-5">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              p.status,
                            )}`}>
                            {normalizeStatus(p.status)}
                          </span>
                        </td>

                        <td className="px-3 py-5 text-right">
                          <Link
                            to={`/admin/packages/${p.id}`}
                            title="View package"
                            className="inline-flex rounded-lg border border-white/10 p-2 text-blue-100 transition hover:border-[#C6A15B]/50 hover:bg-[#C6A15B]/10 hover:text-[#E2BD78]">
                            <Eye className="h-4 w-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>

        {/* RIGHT COLUMN */}
        <div className="grid min-w-0 grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-1">
          {/* FLEET MIX */}
          <Card className="min-w-0 rounded-2xl border border-[#263F64] bg-[#102442] p-5 text-white shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Fleet Mix
                </h2>

                <p className="mt-1 text-xs text-blue-200">
                  Shipment distribution by transport.
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15">
                <Ship className="h-5 w-5 text-[#E2BD78]" />
              </div>
            </div>

            <div className="mt-6 space-y-6">
              {fleet.map((item) => {
                const Icon = item.icon;

                const count = packages.filter(
                  (p) => p.method.toLowerCase() === item.key,
                ).length;

                const percentage = totalPackages
                  ? Math.round((count / totalPackages) * 100)
                  : 0;

                return (
                  <div key={item.key}>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`flex items-center gap-2 text-sm font-semibold ${item.text}`}>
                        <Icon className="h-5 w-5" />
                        {item.label}
                      </span>

                      <span className="font-bold text-white">{count}</span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p className="mt-2 text-right text-xs text-blue-200">
                      {percentage}% of shipments
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* STATUS BREAKDOWN */}
          <Card className="min-w-0 rounded-2xl border border-[#263F64] bg-[#102442] p-5 text-white shadow-lg sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-white">
                  Status Breakdown
                </h2>

                <p className="mt-1 text-xs text-blue-200">
                  Current shipment progress.
                </p>
              </div>

              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#C6A15B]/30 bg-[#C6A15B]/15">
                <TrendingUp className="h-5 w-5 text-[#E2BD78]" />
              </div>
            </div>

            {byStatus.length === 0 ? (
              <div className="mt-5 rounded-xl border border-dashed border-white/15 bg-[#172F52] px-4 py-8 text-center">
                <PackageOpen className="mx-auto h-8 w-8 text-[#E2BD78]" />

                <p className="mt-3 text-sm font-medium text-blue-100">
                  No shipment statuses available.
                </p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                {byStatus.map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between gap-3 border-b border-white/10 pb-3 last:border-0 last:pb-0">
                    <span
                      className={`inline-flex max-w-[80%] rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        status,
                      )}`}>
                      {status}
                    </span>

                    <span className="text-sm font-bold tabular-nums text-white">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4">
              <span className="text-xs font-semibold text-blue-100">
                Total Shipments
              </span>

              <span className="text-sm font-extrabold text-[#E2BD78]">
                {totalPackages}
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
