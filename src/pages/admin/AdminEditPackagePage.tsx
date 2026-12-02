import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useParams, useNavigate } from "react-router-dom";

import {
  Save,
  CheckCircle2,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";
import { Input, Select, Textarea } from "@/components/FormField";

import { usePackages } from "@/contexts/PackageContext";
import { STATUSES, type StatusOption } from "@/data/statuses";

import type { ShippingMethod } from "@/types";

// =====================================================
// FORM TYPES
// =====================================================

type EditForm = {
  senderName: string;
  senderEmail: string;
  senderPhone: string;

  receiverName: string;
  receiverEmail: string;
  receiverPhone: string;

  origin: string;
  destination: string;
  description: string;

  weight: string;
  length: string;
  width: string;
  height: string;

  specialInstructions: string;

  method: ShippingMethod;
  status: StatusOption;

  estimatedCost: string;
  estimatedDelivery: string;
};

// =====================================================
// HELPERS
// =====================================================

function formatDateForInput(value?: string | Date | null): string {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime()) || date.getTime() <= 0) {
    return "";
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function calculateDeliveryDate(method: ShippingMethod): string {
  const date = new Date();

  date.setDate(date.getDate() + (method === "AIR" ? 5 : 21));

  return formatDateForInput(date);
}

function isValidDateInput(value: string): boolean {
  if (!value) return true;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);

  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function normalizeMethod(value: unknown): ShippingMethod {
  return String(value).toUpperCase() === "SEA" ? "SEA" : "AIR";
}

// =====================================================
// COMPONENT
// =====================================================

export default function AdminEditPackagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { packages, updatePackage, loading } = usePackages();

  const pkg = packages.find((p) => String(p.id) === String(id));

  const [form, setForm] = useState<EditForm | null>(null);

  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // =====================================================
  // INITIALIZE FORM
  // =====================================================

  useEffect(() => {
    if (!pkg) return;

    const method = normalizeMethod(pkg.method);

    setForm({
      senderName: pkg.senderName ?? "",
      senderEmail: pkg.senderEmail ?? "",
      senderPhone: pkg.senderPhone ?? "",

      receiverName: pkg.receiverName ?? "",
      receiverEmail: pkg.receiverEmail ?? "",
      receiverPhone: pkg.receiverPhone ?? "",

      origin: pkg.origin ?? "",
      destination: pkg.destination ?? "",

      description: pkg.description ?? "",

      weight: String(pkg.weight ?? ""),

      length: String(pkg.dimensions?.length ?? ""),
      width: String(pkg.dimensions?.width ?? ""),
      height: String(pkg.dimensions?.height ?? ""),

      specialInstructions: pkg.specialInstructions ?? "",

      method,

      status: (pkg.status ?? "Pending") as StatusOption,

      estimatedCost: String(pkg.estimatedCost ?? ""),

      // Keep the date empty if the package has no valid ETA.
      estimatedDelivery: formatDateForInput(pkg.estimatedDelivery),
    });

    setError("");
    setSaved(false);
  }, [pkg]);

  // =====================================================
  // FORM HANDLING
  // =====================================================

  const set =
    (key: keyof EditForm) =>
    (
      e: ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      const value = e.target.value;

      setForm((current) => {
        if (!current) return current;

        const updated: EditForm = {
          ...current,
          [key]: value,
        };

        // Changing method recalculates the suggested date.
        if (key === "method") {
          const method = normalizeMethod(value);

          updated.method = method;
          updated.estimatedDelivery = calculateDeliveryDate(method);
        }

        return updated;
      });

      setSaved(false);
      setError("");
    };

  // =====================================================
  // VALIDATION
  // =====================================================

  const validateForm = (): string | null => {
    if (!form) {
      return "Package information is not loaded.";
    }

    if (!form.senderName.trim()) {
      return "Enter the sender's name.";
    }

    if (!form.senderEmail.trim()) {
      return "Enter the sender's email.";
    }

    if (!form.senderPhone.trim()) {
      return "Enter the sender's phone number.";
    }

    if (!form.receiverName.trim()) {
      return "Enter the receiver's name.";
    }

    if (!form.receiverEmail.trim()) {
      return "Enter the receiver's email.";
    }

    if (!form.receiverPhone.trim()) {
      return "Enter the receiver's phone number.";
    }

    if (!form.origin.trim()) {
      return "Enter the shipment origin.";
    }

    if (!form.destination.trim()) {
      return "Enter the shipment destination.";
    }

    if (
      form.origin.trim().toLowerCase() === form.destination.trim().toLowerCase()
    ) {
      return "Origin and destination cannot be the same.";
    }

    if (!Number.isFinite(Number(form.weight)) || Number(form.weight) <= 0) {
      return "Weight must be greater than zero.";
    }

    if (
      !Number.isFinite(Number(form.length)) ||
      !Number.isFinite(Number(form.width)) ||
      !Number.isFinite(Number(form.height)) ||
      Number(form.length) <= 0 ||
      Number(form.width) <= 0 ||
      Number(form.height) <= 0
    ) {
      return "All package dimensions must be greater than zero.";
    }

    if (
      form.estimatedCost.trim() !== "" &&
      (!Number.isFinite(Number(form.estimatedCost)) ||
        Number(form.estimatedCost) < 0)
    ) {
      return "Estimated cost cannot be negative.";
    }

    // An empty date is allowed. The backend calculates it.
    if (!isValidDateInput(form.estimatedDelivery)) {
      return "Please select a valid estimated delivery date.";
    }

    return null;
  };

  // =====================================================
  // SAVE PACKAGE
  // =====================================================

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!pkg || !form || saving) return;

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSaved(false);

      // Only send a date if the administrator selected one.
      let estimatedDelivery: string | undefined;

      if (form.estimatedDelivery.trim()) {
        const [year, month, day] = form.estimatedDelivery
          .split("-")
          .map(Number);

        const deliveryDate = new Date(Date.UTC(year, month - 1, day, 12));

        if (
          Number.isNaN(deliveryDate.getTime()) ||
          deliveryDate.getUTCFullYear() !== year ||
          deliveryDate.getUTCMonth() !== month - 1 ||
          deliveryDate.getUTCDate() !== day
        ) {
          throw new Error("The estimated delivery date is invalid.");
        }

        estimatedDelivery = deliveryDate.toISOString();
      }

      const updateData = {
        senderName: form.senderName.trim(),
        senderEmail: form.senderEmail.trim(),
        senderPhone: form.senderPhone.trim(),

        receiverName: form.receiverName.trim(),
        receiverEmail: form.receiverEmail.trim(),
        receiverPhone: form.receiverPhone.trim(),

        origin: form.origin.trim(),
        destination: form.destination.trim(),

        description: form.description.trim(),

        weight: Number(form.weight),

        dimensions: {
          length: Number(form.length),
          width: Number(form.width),
          height: Number(form.height),
          unit: "cm" as const,
        },

        specialInstructions: form.specialInstructions.trim(),

        // Normalize method before sending.
        method: normalizeMethod(form.method),

        status: form.status,

        estimatedCost:
          form.estimatedCost.trim() === ""
            ? undefined
            : Number(form.estimatedCost),

        // Undefined when empty: backend calculates automatically.
        estimatedDelivery,
      };

      console.log("[ADMIN EDIT] Sending package update:", updateData);

      await updatePackage(pkg.id, updateData);

      console.log("[ADMIN EDIT] Package update completed:", pkg.id);

      setSaved(true);
    } catch (err) {
      console.error("Failed to update package:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to save package changes. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // LOADING
  // =====================================================

  if (loading && !pkg) {
    return (
      <div className="flex min-h-[300px] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-gold-400" />
      </div>
    );
  }

  // =====================================================
  // PACKAGE NOT FOUND
  // =====================================================

  if (!pkg || !form) {
    return (
      <Card className="mx-auto max-w-lg border-white/5 bg-charcoal-900 p-10 text-center">
        <h2 className="font-display text-xl font-semibold text-white">
          Package not found
        </h2>

        <Button to="/admin/packages" variant="secondary" className="mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to packages
        </Button>
      </Card>
    );
  }

  // =====================================================
  // STYLING
  // =====================================================

  const inputCls =
    "!border-white/10 !bg-charcoal-800 !text-white placeholder:!text-white/70";

  // =====================================================
  // UI
  // =====================================================

  return (
    <div>
      <PageHeader
        title={`Edit ${pkg.trackingNumber}`}
        subtitle="Update shipment information, delivery date and status."
        actions={
          <>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate("/admin/packages")}
              className="!text-navy-300 hover:!bg-white/10 hover:!text-white">
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>

            <Button
              variant="secondary"
              size="sm"
              to={`/admin/packages/${pkg.id}`}>
              View Details
            </Button>
          </>
        }
      />

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* SHIPMENT INFORMATION */}

          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-white">
              Shipment Information
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Select
                id="e-origin"
                label="Origin"
                value={form.origin}
                onChange={set("origin")}
                className={inputCls}>
                {[
                  "London, United Kingdom",
                  "Lagos, Nigeria",
                  "Milan, Italy",
                  "Osaka, Japan",
                  "Manchester, United Kingdom",
                  "New York, United States",
                  "Johannesburg, South Africa",
                  "Toronto, Canada",
                  "Port Harcourt, Nigeria",
                ].map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </Select>

              <Select
                id="e-dest"
                label="Destination"
                value={form.destination}
                onChange={set("destination")}
                className={inputCls}>
                {[
                  "New York, United States",
                  "Accra, Ghana",
                  "Lyon, France",
                  "Mumbai, India",
                  "Port Harcourt, Nigeria",
                  "Warsaw, Poland",
                  "Toronto, Canada",
                  "Johannesburg, South Africa",
                  "London, United Kingdom",
                ].map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </Select>

              <Select
                id="e-method"
                label="Shipping Method"
                value={form.method}
                onChange={set("method")}
                className={inputCls}>
                <option value="AIR">Air Freight</option>
                <option value="SEA">Sea Freight</option>
              </Select>

              <Select
                id="e-status"
                label="Status"
                value={form.status}
                onChange={set("status")}
                className={inputCls}>
                {STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>

              <div className="sm:col-span-2">
                <Textarea
                  id="e-desc"
                  label="Package Description"
                  value={form.description}
                  onChange={set("description")}
                  className={inputCls}
                />
              </div>

              <Input
                id="e-weight"
                label="Weight (kg)"
                type="number"
                min="0.01"
                step="0.1"
                value={form.weight}
                onChange={set("weight")}
                className={inputCls}
              />

              <Input
                id="e-cost"
                label="Estimated Cost (USD)"
                type="number"
                min="0"
                step="0.01"
                value={form.estimatedCost}
                onChange={set("estimatedCost")}
                className={inputCls}
              />

              <Input
                id="e-len"
                label="Length (cm)"
                type="number"
                min="0.01"
                step="0.1"
                value={form.length}
                onChange={set("length")}
                className={inputCls}
              />

              <Input
                id="e-wid"
                label="Width (cm)"
                type="number"
                min="0.01"
                step="0.1"
                value={form.width}
                onChange={set("width")}
                className={inputCls}
              />

              <Input
                id="e-hei"
                label="Height (cm)"
                type="number"
                min="0.01"
                step="0.1"
                value={form.height}
                onChange={set("height")}
                className={inputCls}
              />

              <div>
                <Input
                  id="e-eta"
                  label="Estimated Delivery"
                  type="date"
                  min={formatDateForInput(new Date())}
                  value={form.estimatedDelivery}
                  onChange={set("estimatedDelivery")}
                  className={inputCls}
                />

                <p className="mt-2 text-xs text-navy-300">
                  {form.method === "AIR"
                    ? "Air Freight: default estimate is 5 days."
                    : "Sea Freight: default estimate is 21 days."}
                </p>

                <p className="mt-1 text-xs text-navy-300">
                  Leave empty to calculate automatically.
                </p>
              </div>

              <div className="sm:col-span-2">
                <Textarea
                  id="e-instr"
                  label="Special Instructions"
                  value={form.specialInstructions}
                  onChange={set("specialInstructions")}
                  className={inputCls}
                />
              </div>
            </div>
          </Card>

          {/* SENDER AND RECEIVER */}

          <Card className="border-white/5 bg-charcoal-900 p-6 sm:p-8">
            <h2 className="mb-5 font-display text-lg font-semibold text-white">
              Sender & Receiver
            </h2>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                id="e-sn"
                label="Sender Name"
                value={form.senderName}
                onChange={set("senderName")}
                className={inputCls}
              />

              <Input
                id="e-se"
                label="Sender Email"
                type="email"
                value={form.senderEmail}
                onChange={set("senderEmail")}
                className={inputCls}
              />

              <Input
                id="e-sp"
                label="Sender Phone"
                value={form.senderPhone}
                onChange={set("senderPhone")}
                className={inputCls}
              />

              <Input
                id="e-rn"
                label="Receiver Name"
                value={form.receiverName}
                onChange={set("receiverName")}
                className={inputCls}
              />

              <Input
                id="e-re"
                label="Receiver Email"
                type="email"
                value={form.receiverEmail}
                onChange={set("receiverEmail")}
                className={inputCls}
              />

              <Input
                id="e-rp"
                label="Receiver Phone"
                value={form.receiverPhone}
                onChange={set("receiverPhone")}
                className={inputCls}
              />
            </div>
          </Card>
        </div>

        {/* SIDEBAR */}

        <div className="xl:col-span-1">
          <div className="space-y-6 xl:sticky xl:top-24">
            <Card className="border-white/5 bg-charcoal-900 p-6">
              <h2 className="font-display text-lg font-semibold text-white">
                Current State
              </h2>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-sm text-navy-300">Status</span>
                <StatusBadge status={pkg.status} />
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-navy-300">Tracking</span>

                <span className="break-all font-mono text-gold-400">
                  {pkg.trackingNumber}
                </span>
              </div>

              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="text-navy-300">Events</span>

                <span className="text-white">{pkg.events?.length ?? 0}</span>
              </div>

              <div className="mt-3 flex items-center justify-between gap-3 text-sm">
                <span className="text-navy-300">Estimated delivery</span>

                <span className="text-right text-white">
                  {form.estimatedDelivery || "Automatic"}
                </span>
              </div>

              {error && (
                <div className="mt-4 flex gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                  <AlertCircle className="h-5 w-5 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              {saved && (
                <p className="mt-4 flex items-center gap-1.5 rounded-lg bg-emerald-500/10 px-3 py-2 text-sm font-medium text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  Changes saved successfully.
                </p>
              )}

              <Button
                type="submit"
                variant="gold"
                size="lg"
                disabled={saving}
                className="mt-5 w-full">
                {saving ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </Card>

            <Card className="border-gold-500/20 bg-gold-500/5 p-6">
              <h3 className="text-sm font-semibold text-gold-400">
                Delivery estimate
              </h3>

              <p className="mt-2 text-sm leading-relaxed text-navy-200">
                Changing the shipping method suggests a new delivery date. You
                can enter a custom date or leave the field empty to let the
                backend calculate it automatically.
              </p>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
