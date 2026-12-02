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
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import StatCard from "@/components/StatCard";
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

function getStatusStyle(status: string) {
  const normalized = status.toLowerCase().replace(/[_-]/g, " ");

  switch (normalized) {
    case "pending":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";

    case "confirmed":
      return "bg-blue-500/15 text-blue-300 border-blue-500/30";

    case "processing":
      return "bg-purple-500/15 text-purple-300 border-purple-500/30";

    case "in transit":
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";

    case "arrived":
      return "bg-indigo-500/15 text-indigo-300 border-indigo-500/30";

    case "delivered":
      return "bg-emerald-500/15 text-emerald-300 border-emerald-500/30";

    case "cancelled":
      return "bg-red-500/15 text-red-300 border-red-500/30";

    default:
      return "bg-gray-500/15 text-gray-300 border-gray-500/30";
  }
}

function getMethodStyle(method: string) {
  if (method.toLowerCase() === "air") {
    return "bg-sky-500/15 text-sky-300";
  }

  return "bg-indigo-500/15 text-indigo-300";
}

export default function AdminOverviewPage() {
  const { packages } = usePackages();

  const totalPackages = packages.length;

  const revenue = useMemo(
    () =>
      packages
        .filter(
          (p) => p.status.toLowerCase().replace(/[_-]/g, " ") !== "cancelled",
        )
        .reduce((sum, p) => sum + (Number(p.estimatedCost) || 0), 0),
    [packages],
  );

  const active = packages.filter((p) => {
    const status = p.status.toLowerCase().replace(/[_-]/g, " ");
    return !["delivered", "cancelled"].includes(status);
  }).length;

  const customerCount = new Set(
    packages.map((p) => p.customerId).filter(Boolean),
  ).size;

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
      const status = p.status.replace(/_/g, " ");
      counts.set(status, (counts.get(status) ?? 0) + 1);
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

  return (
    <div className="min-h-screen  font-medium space-y-8 text-blue-black 00">
      {/* Page Header */}
      <PageHeader
        title="Operations Overview"
        subtitle="Live snapshot of shipments, revenue and customers."
        actions={
          <Button to="/admin/packages/new" variant="gold">
            <Package className="h-4 w-4" />
            Create Package
          </Button>
        }
      />

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total Shipments"
          value={String(totalPackages)}
          icon={Package}
          accent
        />

        <StatCard
          label="Active Shipments"
          value={String(active)}
          icon={TrendingUp}
        />

        <StatCard
          label="Estimated Revenue"
          value={formatCurrency(revenue)}
          icon={DollarSign}
          accent
        />

        <StatCard
          label="Customers with Shipments"
          value={String(customerCount)}
          icon={Users}
        />
      </div>

      {/* Main Dashboard */}
      <div className="grid gap-6 xl:grid-cols-3">
        {/* Latest Shipments */}
        <Card className="border border-white/10 bg-[#111D30] p-5 sm:p-6 xl:col-span-2">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-white">
                Latest Shipments
              </h2>
              <p className="mt-1 text-sm text-gray-400">
                Recently created cargo packages
              </p>
            </div>

            <Link
              to="/admin/packages"
              className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#D6B36A] hover:text-[#F0D18C]">
              Manage all
              <ArrowRight size={16} />
            </Link>
          </div>

          {recent.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-14 text-center">
              <div className="mb-4 rounded-full bg-white/5 p-5">
                <PackageOpen className="h-8 w-8 text-[#D6B36A]" />
              </div>

              <h3 className="font-semibold text-white">No shipments yet</h3>

              <p className="mt-2 text-sm text-gray-400">
                Create your first package to see it here.
              </p>

              <Button to="/admin/packages/new" variant="gold" className="mt-5">
                <Package className="h-4 w-4" />
                Create Package
              </Button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-white/10 text-xs uppercase tracking-wider text-gray-400">
                    <th className="px-3 py-4 font-medium">Tracking</th>
                    <th className="px-3 py-4 font-medium">Customer</th>
                    <th className="px-3 py-4 font-medium">Route</th>
                    <th className="px-3 py-4 font-medium">Method</th>
                    <th className="px-3 py-4 font-medium">Delivery</th>
                    <th className="px-3 py-4 font-medium">Status</th>
                    <th className="px-3 py-4 text-right font-medium">View</th>
                  </tr>
                </thead>

                <tbody>
                  {recent.map((p) => {
                    const record = p as PackageWithCustomer;

                    const customer =
                      record.customerName ||
                      USERS.find((u) => String(u.id) === String(p.customerId))
                        ?.name ||
                      record.senderName ||
                      "Customer";

                    return (
                      <tr
                        key={p.id}
                        className="border-b border-white/[0.06] transition-colors hover:bg-white/[0.04]">
                        <td className="whitespace-nowrap px-3 py-4">
                          <Link
                            to={`/admin/packages/${p.id}`}
                            className="font-mono text-xs font-semibold text-[#E4BD72] hover:text-white">
                            {p.trackingNumber}
                          </Link>
                        </td>

                        <td className="px-3 py-4">
                          <span className="text-sm font-medium text-white">
                            {customer}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-3 py-4">
                          <div className="text-sm text-gray-200">
                            {p.origin.split(",")[0]}
                          </div>
                          <div className="mt-1 flex items-center gap-1 text-xs text-gray-500">
                            <ArrowRight size={12} />
                            {p.destination.split(",")[0]}
                          </div>
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${getMethodStyle(
                              p.method,
                            )}`}>
                            {p.method.toLowerCase() === "air" ? (
                              <Plane size={13} />
                            ) : (
                              <Ship size={13} />
                            )}
                            {p.method.toUpperCase()}
                          </span>
                        </td>

                        <td className="whitespace-nowrap px-3 py-4 text-sm text-gray-300">
                          {formatDate(p.estimatedDelivery)}
                        </td>

                        <td className="px-3 py-4">
                          <span
                            className={`inline-flex whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                              p.status,
                            )}`}>
                            {p.status.replace(/_/g, " ")}
                          </span>
                        </td>

                        <td className="px-3 py-4 text-right">
                          <Link
                            to={`/admin/packages/${p.id}`}
                            title="View package"
                            className="inline-flex rounded-lg border border-white/10 p-2 text-gray-300 transition-colors hover:border-[#D6B36A]/50 hover:bg-[#D6B36A]/10 hover:text-[#E4BD72]">
                            <Eye size={16} />
                          </Link>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Fleet Mix */}
          <Card className="border border-white/10 bg-[#111D30] p-6">
            <h2 className="text-lg font-semibold text-white">Fleet Mix</h2>

            <p className="mt-1 text-sm text-gray-400">
              Shipment distribution by transport
            </p>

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
                    <div className="flex items-center justify-between">
                      <span
                        className={`flex items-center gap-2 text-sm font-medium ${item.text}`}>
                        <Icon size={18} />
                        {item.label}
                      </span>

                      <span className="font-semibold text-white">{count}</span>
                    </div>

                    <div className="mt-3 h-2 overflow-hidden rounded-full bg-white/10">
                      <div
                        className={`h-full rounded-full ${item.color} transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <p className="mt-2 text-right text-xs text-gray-500">
                      {percentage}% of shipments
                    </p>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Status Breakdown */}
          <Card className="border border-white/10 bg-[#111D30] p-6">
            <h2 className="text-lg font-semibold text-white">
              Status Breakdown
            </h2>

            <p className="mt-1 text-sm text-gray-400">
              Current shipment progress
            </p>

            {byStatus.length === 0 ? (
              <p className="py-8 text-center text-sm text-gray-500">
                No shipment statuses available.
              </p>
            ) : (
              <div className="mt-5 space-y-4">
                {byStatus.map(([status, count]) => (
                  <div
                    key={status}
                    className="flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
                        status,
                      )}`}>
                      {status}
                    </span>

                    <span className="text-sm font-semibold tabular-nums text-white">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
