import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Plus,
  Eye,
  Pencil,
  FileDown,
  ArrowRight,
  SlidersHorizontal,
  Loader2,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";
import Modal from "@/components/Modal";
import Table, { type TableColumn } from "@/components/Table";
import { Select } from "@/components/FormField";

import { usePackages } from "@/contexts/PackageContext";
import { USERS } from "@/data/mockData";
import { downloadPackagePDF } from "@/utils/pdf";
import { formatCurrency, formatDate } from "@/utils/format";

import type { CargoPackage, PackageStatus } from "@/types";

/**
 * Frontend statuses.
 * The PackageContext should convert "In Transit" to the GraphQL
 * enum value "In_Transit" before sending it to the backend.
 */
const STATUSES: PackageStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "In Transit",
  "Arrived",
  "Delivered",
  "Cancelled",
];

/**
 * GraphQL ShipmentMethod enum:
 * AIR | SEA
 *
 * Both values must be uppercase.
 */
type ShippingMethod = "AIR" | "SEA";

interface PackageForm {
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  receiverName: string;
  receiverEmail: string;
  receiverPhone: string;
  origin: string;
  destination: string;
  method: ShippingMethod;
  description: string;
  weight: string;
  length: string;
  width: string;
  height: string;
  specialInstructions: string;
  estimatedCost: string;
  estimatedDelivery: string;
  status: PackageStatus;
}

const inputClass =
  "w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-950 outline-none placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10";

const labelClass =
  "mb-2 block text-xs font-bold uppercase tracking-wider text-slate-700";

/**
 * Normalize method values from the backend or frontend.
 *
 * Handles:
 * AIR, air, Air Freight
 * SEA, sea, Sea Freight
 */
function normalizeMethod(value: unknown): ShippingMethod | "" {
  const method = String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s_-]+/g, "");

  if (method === "AIR" || method === "AIRFREIGHT") {
    return "AIR";
  }

  if (method === "SEA" || method === "SEAFREIGHT") {
    return "SEA";
  }

  return "";
}

function formatDateForInput(value: string | Date | undefined): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().slice(0, 10);
}

function createForm(pkg: CargoPackage): PackageForm {
  return {
    senderName: pkg.senderName ?? "",
    senderEmail: pkg.senderEmail ?? "",
    senderPhone: pkg.senderPhone ?? "",
    receiverName: pkg.receiverName ?? "",
    receiverEmail: pkg.receiverEmail ?? "",
    receiverPhone: pkg.receiverPhone ?? "",
    origin: pkg.origin ?? "",
    destination: pkg.destination ?? "",
    method: normalizeMethod(pkg.method) || "AIR",
    description: pkg.description ?? "",
    weight: String(pkg.weight ?? ""),
    length: String(pkg.dimensions?.length ?? ""),
    width: String(pkg.dimensions?.width ?? ""),
    height: String(pkg.dimensions?.height ?? ""),
    specialInstructions: pkg.specialInstructions ?? "",
    estimatedCost: String(pkg.estimatedCost ?? ""),
    estimatedDelivery: formatDateForInput(pkg.estimatedDelivery),
    status: pkg.status,
  };
}

export default function AdminManagePackagesPage() {
  const { packages, updateStatus, updatePackage } = usePackages();

  const [query, setQuery] = useState("");

  const [statusFilter, setStatusFilter] = useState<"all" | PackageStatus>(
    "all",
  );

  const [methodFilter, setMethodFilter] = useState<"all" | ShippingMethod>(
    "all",
  );

  // Status modal
  const [statusTarget, setStatusTarget] = useState<CargoPackage | null>(null);

  const [nextStatus, setNextStatus] = useState<PackageStatus>("Pending");

  const [updating, setUpdating] = useState(false);
  const [statusError, setStatusError] = useState("");

  // Edit modal
  const [editTarget, setEditTarget] = useState<CargoPackage | null>(null);

  const [editForm, setEditForm] = useState<PackageForm | null>(null);

  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Search and filter packages
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();

    return packages.filter((pkg) => {
      const customer = USERS.find(
        (user) => String(user.id) === String(pkg.customerId),
      );

      const customerName = customer?.name ?? pkg.senderName ?? "";

      const matchQuery =
        !q ||
        pkg.trackingNumber?.toLowerCase().includes(q) ||
        pkg.origin?.toLowerCase().includes(q) ||
        pkg.destination?.toLowerCase().includes(q) ||
        pkg.receiverName?.toLowerCase().includes(q) ||
        customerName.toLowerCase().includes(q);

      const matchStatus = statusFilter === "all" || pkg.status === statusFilter;

      const matchMethod =
        methodFilter === "all" || normalizeMethod(pkg.method) === methodFilter;

      return matchQuery && matchStatus && matchMethod;
    });
  }, [packages, query, statusFilter, methodFilter]);

  // Open status modal
  const openStatusModal = (pkg: CargoPackage) => {
    setStatusTarget(pkg);
    setNextStatus(pkg.status);
    setStatusError("");
  };

  // Close status modal
  const closeStatusModal = () => {
    if (updating) return;

    setStatusTarget(null);
    setStatusError("");
  };

  // Update shipment status
  const confirmStatus = async () => {
    if (!statusTarget || updating) return;

    try {
      setUpdating(true);
      setStatusError("");

      await updateStatus(statusTarget.id, nextStatus);

      setStatusTarget(null);
    } catch (error) {
      console.error("Failed to update package status:", error);

      setStatusError(
        error instanceof Error
          ? error.message
          : "Unable to update shipment status. Please try again.",
      );
    } finally {
      setUpdating(false);
    }
  };

  // Open edit modal
  const openEditModal = (pkg: CargoPackage) => {
    setEditTarget(pkg);
    setEditForm(createForm(pkg));
    setEditError("");
  };

  // Close edit modal
  const closeEditModal = () => {
    if (savingEdit) return;

    setEditTarget(null);
    setEditForm(null);
    setEditError("");
  };

  // Update one form field
  const handleEditChange = (field: keyof PackageForm, value: string) => {
    setEditForm((current) =>
      current ? { ...current, [field]: value } : current,
    );
  };

  // Validate and save edited package
  const savePackage = async () => {
    if (!editTarget || !editForm || savingEdit) return;

    setEditError("");

    if (
      !editForm.senderName.trim() ||
      !editForm.receiverName.trim() ||
      !editForm.origin.trim() ||
      !editForm.destination.trim()
    ) {
      setEditError(
        "Please complete the sender, receiver, origin and destination fields.",
      );
      return;
    }

    if (
      editForm.senderEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.senderEmail)
    ) {
      setEditError("Please enter a valid sender email address.");
      return;
    }

    if (
      editForm.receiverEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(editForm.receiverEmail)
    ) {
      setEditError("Please enter a valid receiver email address.");
      return;
    }

    const weight = Number(editForm.weight);
    const length = Number(editForm.length);
    const width = Number(editForm.width);
    const height = Number(editForm.height);
    const estimatedCost = Number(editForm.estimatedCost);

    if (!Number.isFinite(weight) || weight <= 0) {
      setEditError("Please enter a valid package weight greater than zero.");
      return;
    }

    if (!Number.isFinite(estimatedCost) || estimatedCost < 0) {
      setEditError("Please enter a valid shipping cost.");
      return;
    }

    if (
      [length, width, height].some(
        (value) => !Number.isFinite(value) || value <= 0,
      )
    ) {
      setEditError("Please enter valid package dimensions greater than zero.");
      return;
    }

    // Normalize method before sending it to GraphQL.
    const shippingMethod = normalizeMethod(editForm.method);

    if (!shippingMethod) {
      setEditError("Please select a valid shipping method.");
      return;
    }

    try {
      setSavingEdit(true);

      // Update package information.
      await updatePackage(editTarget.id, {
        senderName: editForm.senderName.trim(),
        senderEmail: editForm.senderEmail.trim(),
        senderPhone: editForm.senderPhone.trim(),
        receiverName: editForm.receiverName.trim(),
        receiverEmail: editForm.receiverEmail.trim(),
        receiverPhone: editForm.receiverPhone.trim(),
        origin: editForm.origin.trim(),
        destination: editForm.destination.trim(),

        // GraphQL requires AIR or SEA.
        method: shippingMethod,

        description: editForm.description.trim(),
        weight,

        dimensions: {
          length,
          width,
          height,
          unit: "cm",
        },

        specialInstructions: editForm.specialInstructions.trim(),

        estimatedCost,

        estimatedDelivery: editForm.estimatedDelivery || undefined,
      });

      // Update status separately.
      // PackageContext must map "In Transit" to "In_Transit".
      if (editForm.status !== editTarget.status) {
        await updateStatus(editTarget.id, editForm.status);
      }

      setEditTarget(null);
      setEditForm(null);
      setEditError("");
    } catch (error) {
      console.error("Failed to edit package:", error);

      setEditError(
        error instanceof Error
          ? error.message
          : "Unable to save package changes. Please try again.",
      );
    } finally {
      setSavingEdit(false);
    }
  };

  // Table columns
  const columns: TableColumn<CargoPackage>[] = [
    {
      key: "tracking",
      header: "Tracking Number",
      render: (pkg) => (
        <Link
          to={`/admin/packages/${pkg.id}`}
          className="font-mono text-xs font-bold tracking-wide text-amber-300 transition-colors hover:text-amber-200 hover:underline">
          {pkg.trackingNumber}
        </Link>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      render: (pkg) => {
        const customer = USERS.find(
          (user) => String(user.id) === String(pkg.customerId),
        );

        return (
          <span className="text-sm font-semibold text-slate-100">
            {customer?.name ?? pkg.senderName ?? "—"}
          </span>
        );
      },
    },
    {
      key: "route",
      header: "Route",
      render: (pkg) => (
        <span className="whitespace-nowrap text-sm font-medium text-slate-200">
          {pkg.origin.split(",")[0]} → {pkg.destination.split(",")[0]}
        </span>
      ),
    },
    {
      key: "method",
      header: "Method",
      render: (pkg) => (
        <span className="text-sm font-semibold text-slate-200">
          {normalizeMethod(pkg.method) === "AIR"
            ? "Air Freight"
            : normalizeMethod(pkg.method) === "SEA"
              ? "Sea Freight"
              : "—"}
        </span>
      ),
    },
    {
      key: "cost",
      header: "Shipping Cost",
      render: (pkg) => (
        <span className="whitespace-nowrap text-sm font-bold tabular-nums text-white">
          {formatCurrency(pkg.estimatedCost)}
        </span>
      ),
    },
    {
      key: "eta",
      header: "Est. Delivery",
      render: (pkg) => (
        <span className="whitespace-nowrap text-sm font-medium text-slate-300">
          {formatDate(pkg.estimatedDelivery)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (pkg) => <StatusBadge status={pkg.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (pkg) => {
        const customer = USERS.find(
          (user) => String(user.id) === String(pkg.customerId),
        );

        return (
          <div className="flex justify-end gap-1">
            <Link
              to={`/admin/packages/${pkg.id}`}
              title="View package"
              className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white">
              <Eye className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={() => openEditModal(pkg)}
              title="Edit package"
              className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white">
              <Pencil className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => openStatusModal(pkg)}
              title="Update status"
              className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-700 hover:text-white">
              <ArrowRight className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => downloadPackagePDF(pkg, customer)}
              title="Download PDF waybill"
              className="rounded-lg p-2 text-amber-300 transition hover:bg-slate-700 hover:text-amber-200">
              <FileDown className="h-4 w-4" />
            </button>
          </div>
        );
      },
    },
  ];

  return (
    <div className="min-h-full space-y-6 font-sans antialiased">
      <PageHeader
        title="Manage Packages"
        subtitle={`${filtered.length} shipment${filtered.length === 1 ? "" : "s"} shown`}
        actions={
          <Button to="/admin/packages/new" variant="gold">
            <Plus className="h-4 w-4" />
            Create Package
          </Button>
        }
      />

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:flex-wrap sm:items-end">
        <div className="min-w-[220px] flex-1">
          <label htmlFor="admin-package-search" className={labelClass}>
            Search packages
          </label>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />

            <input
              id="admin-package-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search tracking, customer, route or receiver..."
              className={`${inputClass} bg-slate-50 pl-10`}
            />
          </div>
        </div>

        <div className="w-full sm:w-auto">
          <label htmlFor="admin-filter-status" className={labelClass}>
            Shipment status
          </label>

          <Select
            id="admin-filter-status"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as "all" | PackageStatus)
            }
            className="!w-full !rounded-xl !border-slate-300 !bg-slate-50 !py-3 !text-sm !font-semibold !text-slate-900 sm:!min-w-[160px]">
            <option value="all">All Statuses</option>

            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </div>

        <div className="w-full sm:w-auto">
          <label htmlFor="admin-filter-method" className={labelClass}>
            Shipping method
          </label>

          <Select
            id="admin-filter-method"
            value={methodFilter}
            onChange={(event) =>
              setMethodFilter(event.target.value as "all" | ShippingMethod)
            }
            className="!w-full !rounded-xl !border-slate-300 !bg-slate-50 !py-3 !text-sm !font-semibold !text-slate-900 sm:!min-w-[160px]">
            <option value="all">All Methods</option>
            <option value="AIR">Air Freight</option>
            <option value="SEA">Sea Freight</option>
          </Select>
        </div>
      </div>

      {/* FILTER RESULT */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-700">
          Showing {filtered.length} of {packages.length} shipments
        </p>

        {(query || statusFilter !== "all" || methodFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
              setMethodFilter("all");
            }}
            className="text-sm font-bold text-amber-700 hover:text-amber-900">
            Clear filters
          </button>
        )}
      </div>

      {/* PACKAGES TABLE */}
      <div
        className="
          overflow-x-auto rounded-2xl border border-slate-700 bg-gray-900 shadow-xl
          [&_table]:!w-full
          [&_table]:!bg-gray-900
          [&_thead]:!bg-gray-800
          [&_th]:!bg-gray-800
          [&_th]:!px-5
          [&_th]:!py-4
          [&_th]:!text-left
          [&_th]:!text-[11px]
          [&_th]:!font-extrabold
          [&_th]:!uppercase
          [&_th]:!tracking-wider
          [&_th]:!text-slate-100
          [&_td]:!px-5
          [&_td]:!py-4
          [&_td]:!text-sm
          [&_td]:!text-slate-100
          [&_tbody]:!bg-gray-900
          [&_tbody_tr]:!border-t
          [&_tbody_tr]:!border-slate-700
          [&_tbody_tr]:!bg-gray-900
          [&_tbody_tr:hover]:!bg-gray-800
        ">
        <Table
          columns={columns}
          data={filtered}
          rowKey={(pkg) => pkg.id}
          emptyMessage={
            <span className="flex flex-col items-center gap-3 py-10">
              <SlidersHorizontal className="h-9 w-9 text-slate-400" />

              <span className="text-sm font-bold text-white">
                No packages found
              </span>

              <span className="text-xs font-medium text-slate-300">
                Try changing your search or filters.
              </span>
            </span>
          }
        />
      </div>

      {/* EDIT PACKAGE MODAL */}
      <Modal
        open={editTarget !== null}
        onClose={closeEditModal}
        title={`Edit Package — ${editTarget?.trackingNumber ?? ""}`}
        footer={
          <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              onClick={closeEditModal}
              disabled={savingEdit}>
              Cancel
            </Button>

            <Button variant="gold" onClick={savePackage} disabled={savingEdit}>
              {savingEdit ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        }>
        {editForm && (
          <div className="max-h-[65vh] space-y-6 overflow-y-auto pr-1">
            {editError && (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
                {editError}
              </div>
            )}

            {/* SENDER DETAILS */}
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  Sender Details
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Information about the person sending the shipment.
                </p>
              </div>

              <div>
                <label className={labelClass}>Sender Name</label>

                <input
                  value={editForm.senderName}
                  onChange={(e) =>
                    handleEditChange("senderName", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter sender name"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Sender Email</label>

                  <input
                    type="email"
                    value={editForm.senderEmail}
                    onChange={(e) =>
                      handleEditChange("senderEmail", e.target.value)
                    }
                    className={inputClass}
                    placeholder="sender@example.com"
                  />
                </div>

                <div>
                  <label className={labelClass}>Sender Phone</label>

                  <input
                    type="tel"
                    value={editForm.senderPhone}
                    onChange={(e) =>
                      handleEditChange("senderPhone", e.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-200" />

            {/* RECEIVER DETAILS */}
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  Receiver Details
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Information about the person receiving the shipment.
                </p>
              </div>

              <div>
                <label className={labelClass}>Receiver Name</label>

                <input
                  value={editForm.receiverName}
                  onChange={(e) =>
                    handleEditChange("receiverName", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Enter receiver name"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Receiver Email</label>

                  <input
                    type="email"
                    value={editForm.receiverEmail}
                    onChange={(e) =>
                      handleEditChange("receiverEmail", e.target.value)
                    }
                    className={inputClass}
                    placeholder="receiver@example.com"
                  />
                </div>

                <div>
                  <label className={labelClass}>Receiver Phone</label>

                  <input
                    type="tel"
                    value={editForm.receiverPhone}
                    onChange={(e) =>
                      handleEditChange("receiverPhone", e.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter phone number"
                  />
                </div>
              </div>
            </section>

            <div className="border-t border-slate-200" />

            {/* SHIPPING DETAILS */}
            <section className="space-y-4">
              <div>
                <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                  Shipping Details
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Origin</label>

                  <input
                    value={editForm.origin}
                    onChange={(e) => handleEditChange("origin", e.target.value)}
                    className={inputClass}
                    placeholder="Shipment origin"
                  />
                </div>

                <div>
                  <label className={labelClass}>Destination</label>

                  <input
                    value={editForm.destination}
                    onChange={(e) =>
                      handleEditChange("destination", e.target.value)
                    }
                    className={inputClass}
                    placeholder="Shipment destination"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Shipping Method</label>

                <Select
                  value={editForm.method}
                  onChange={(e) =>
                    handleEditChange(
                      "method",
                      normalizeMethod(e.target.value) || "AIR",
                    )
                  }
                  className="!w-full !rounded-xl !border-slate-300 !bg-white !py-3 !text-sm !font-semibold !text-slate-900">
                  <option value="AIR">Air Freight</option>
                  <option value="SEA">Sea Freight</option>
                </Select>
              </div>

              <div>
                <label className={labelClass}>Package Description</label>

                <textarea
                  rows={3}
                  value={editForm.description}
                  onChange={(e) =>
                    handleEditChange("description", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Describe the shipment contents..."
                />
              </div>

              <div>
                <label className={labelClass}>Weight (kg)</label>

                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={editForm.weight}
                  onChange={(e) => handleEditChange("weight", e.target.value)}
                  className={inputClass}
                  placeholder="Enter weight"
                />
              </div>

              <div>
                <label className={labelClass}>Dimensions (cm)</label>

                <div className="grid grid-cols-3 gap-3">
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={editForm.length}
                    onChange={(e) => handleEditChange("length", e.target.value)}
                    className={inputClass}
                    placeholder="Length"
                  />

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={editForm.width}
                    onChange={(e) => handleEditChange("width", e.target.value)}
                    className={inputClass}
                    placeholder="Width"
                  />

                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={editForm.height}
                    onChange={(e) => handleEditChange("height", e.target.value)}
                    className={inputClass}
                    placeholder="Height"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Special Instructions</label>

                <textarea
                  rows={3}
                  value={editForm.specialInstructions}
                  onChange={(e) =>
                    handleEditChange("specialInstructions", e.target.value)
                  }
                  className={inputClass}
                  placeholder="Any special handling instructions..."
                />
              </div>
            </section>

            <div className="border-t border-slate-200" />

            {/* DELIVERY AND PAYMENT */}
            <section className="space-y-4">
              <h3 className="text-sm font-extrabold uppercase tracking-wider text-slate-900">
                Delivery and Payment
              </h3>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className={labelClass}>Shipping Cost</label>

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editForm.estimatedCost}
                    onChange={(e) =>
                      handleEditChange("estimatedCost", e.target.value)
                    }
                    className={inputClass}
                    placeholder="Enter shipping cost"
                  />
                </div>

                <div>
                  <label className={labelClass}>Estimated Delivery</label>

                  <input
                    type="date"
                    value={editForm.estimatedDelivery}
                    onChange={(e) =>
                      handleEditChange("estimatedDelivery", e.target.value)
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Shipment Status</label>

                <Select
                  value={editForm.status}
                  onChange={(e) => handleEditChange("status", e.target.value)}
                  className="!w-full !rounded-xl !border-slate-300 !bg-white !py-3 !text-sm !font-semibold !text-slate-900">
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </Select>
              </div>
            </section>
          </div>
        )}
      </Modal>

      {/* UPDATE STATUS MODAL */}
      <Modal
        open={statusTarget !== null}
        onClose={closeStatusModal}
        title={`Update Status — ${statusTarget?.trackingNumber ?? ""}`}
        footer={
          <div className="flex w-full flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <Button
              variant="ghost"
              onClick={closeStatusModal}
              disabled={updating}>
              Cancel
            </Button>

            <Button variant="gold" onClick={confirmStatus} disabled={updating}>
              {updating ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </>
              ) : (
                "Update Status"
              )}
            </Button>
          </div>
        }>
        <div className="space-y-5 font-sans">
          {statusError && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm font-semibold text-red-700">
              {statusError}
            </div>
          )}

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-600">
              Current status
            </p>

            <StatusBadge status={statusTarget?.status ?? "Pending"} />
          </div>

          <Select
            id="next-status"
            label="New Status"
            value={nextStatus}
            onChange={(event) =>
              setNextStatus(event.target.value as PackageStatus)
            }
            className="!rounded-xl !border-slate-300 !bg-white !text-sm !font-semibold !text-slate-900">
            {STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>

          <p className="text-sm font-medium leading-6 text-slate-600">
            Updating the shipment status will add a tracking event so the
            customer can see the latest shipment progress.
          </p>
        </div>
      </Modal>
    </div>
  );
}
