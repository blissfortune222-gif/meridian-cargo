import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { jsPDF } from "jspdf";

import {
  Package,
  Plane,
  Ship,
  User,
  MapPin,
  Weight,
  CalendarDays,
  Save,
  Download,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  FileText,
  Truck,
  Ruler,
  ShieldCheck,
  Loader2,
} from "lucide-react";

import type { CargoPackage } from "@/types";
import { STATUSES } from "@/data/statuses";
import { usePackages } from "@/contexts/PackageContext";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";

const ADMIN_PATH = "/admin";

type FormState = {
  customerId: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  receiverName: string;
  receiverEmail: string;
  receiverPhone: string;
  origin: string;
  destination: string;
  method: "air" | "sea";
  description: string;
  weight: string;
  length: string;
  width: string;
  height: string;
  specialInstructions: string;
  status: CargoPackage["status"];
  estimatedCost: string;
  estimatedDelivery: string;
};

const inputClass =
  "w-full rounded-xl border border-white/10 bg-[#111D30] px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/10";

const labelClass = "mb-2 block text-sm font-semibold text-slate-200";

function getDateInput(date?: string) {
  if (date) {
    const parsed = new Date(date);

    if (!Number.isNaN(parsed.getTime())) {
      const offset = parsed.getTimezoneOffset() * 60000;
      return new Date(parsed.getTime() - offset).toISOString().slice(0, 10);
    }
  }

  const futureDate = new Date();
  futureDate.setDate(futureDate.getDate() + 7);

  const offset = futureDate.getTimezoneOffset() * 60000;

  return new Date(futureDate.getTime() - offset).toISOString().slice(0, 10);
}

function makeForm(pkg?: CargoPackage): FormState {
  return {
    customerId: pkg?.customerId ?? "",
    senderName: pkg?.senderName ?? "",
    senderEmail: pkg?.senderEmail ?? "",
    senderPhone: pkg?.senderPhone ?? "",
    receiverName: pkg?.receiverName ?? "",
    receiverEmail: pkg?.receiverEmail ?? "",
    receiverPhone: pkg?.receiverPhone ?? "",
    origin: pkg?.origin ?? "",
    destination: pkg?.destination ?? "",
    method: (pkg?.method ?? "air") as "air" | "sea",
    description: pkg?.description ?? "",
    weight: String(pkg?.weight ?? ""),
    length: String(pkg?.dimensions?.length ?? ""),
    width: String(pkg?.dimensions?.width ?? ""),
    height: String(pkg?.dimensions?.height ?? ""),
    specialInstructions: pkg?.specialInstructions ?? "",
    status: pkg?.status ?? "Pending",
    estimatedCost: String(pkg?.estimatedCost ?? ""),
    estimatedDelivery: getDateInput(pkg?.estimatedDelivery),
  };
}

// --------------------------------------------------
// PDF Waybill
// --------------------------------------------------

function downloadPackagePdf(pkg: CargoPackage) {
  const doc = new jsPDF({
    orientation: "portrait",
    unit: "mm",
    format: "a4",
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 16;
  const contentWidth = pageWidth - margin * 2;

  const clean = (value: unknown) =>
    String(value ?? "-")
      .normalize("NFKD")
      .replace(/[^\x20-\x7E]/g, " ")
      .trim() || "-";

  const line = (y: number) => {
    doc.setDrawColor(225, 230, 238);
    doc.line(margin, y, pageWidth - margin, y);
  };

  const section = (heading: string, y: number) => {
    doc.setFillColor(244, 246, 250);
    doc.roundedRect(margin, y, contentWidth, 9, 2, 2, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(17, 42, 75);
    doc.text(clean(heading).toUpperCase(), margin + 3, y + 6);

    return y + 15;
  };

  const field = (
    heading: string,
    value: unknown,
    x: number,
    y: number,
    width = 82,
  ) => {
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(110, 120, 135);
    doc.text(clean(heading), x, y);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(30, 42, 60);

    const lines = doc.splitTextToSize(clean(value), width);
    doc.text(lines, x, y + 5);

    return Math.max(14, lines.length * 4.5 + 8);
  };

  // Header
  doc.setFillColor(13, 31, 54);
  doc.rect(0, 0, pageWidth, 43, "F");

  doc.setFillColor(197, 153, 73);
  doc.rect(0, 43, pageWidth, 2, "F");

  doc.setTextColor(232, 196, 125);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(19);
  doc.text("MERIDIAN CARGO", margin, 17);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.text("GLOBAL LOGISTICS & FREIGHT SERVICES", margin, 24);

  doc.setFontSize(15);
  doc.text("SHIPMENT WAYBILL", pageWidth - margin, 17, {
    align: "right",
  });

  doc.setFontSize(8);
  doc.setFont("helvetica", "normal");
  doc.text("OFFICIAL PACKAGE DOCUMENT", pageWidth - margin, 24, {
    align: "right",
  });

  let y = 56;

  doc.setFontSize(8);
  doc.setTextColor(110, 120, 135);
  doc.text("TRACKING NUMBER", margin, y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(16);
  doc.setTextColor(17, 42, 75);
  doc.text(clean(pkg.trackingNumber), margin, y + 8);

  doc.setFontSize(9);
  doc.text(
    `STATUS: ${clean(pkg.status).toUpperCase()}`,
    pageWidth - margin,
    y + 8,
    { align: "right" },
  );

  y += 19;
  line(y);
  y += 10;

  y = section("Sender Information", y);
  const senderHeight = field("Sender Name", pkg.senderName, margin, y);
  field("Sender Email", pkg.senderEmail, 108, y);
  y += senderHeight;

  const senderPhoneHeight = field("Phone Number", pkg.senderPhone, margin, y);
  y += senderPhoneHeight + 3;

  y = section("Receiver Information", y);
  const receiverHeight = field("Receiver Name", pkg.receiverName, margin, y);
  field("Receiver Email", pkg.receiverEmail, 108, y);
  y += receiverHeight;

  const receiverPhoneHeight = field(
    "Phone Number",
    pkg.receiverPhone,
    margin,
    y,
  );
  y += receiverPhoneHeight + 3;

  y = section("Shipment Route", y);
  const routeHeight = field("Origin", pkg.origin, margin, y);
  field("Destination", pkg.destination, 108, y);
  y += routeHeight + 3;

  y = section("Shipment Details", y);

  const rows: Array<[string, unknown, string, unknown]> = [
    [
      "Description",
      pkg.description,
      "Method",
      `${pkg.method.toUpperCase()} FREIGHT`,
    ],
    [
      "Weight",
      `${pkg.weight} kg`,
      "Estimated Cost",
      `USD ${Number(pkg.estimatedCost ?? 0).toFixed(2)}`,
    ],
    [
      "Dimensions",
      `${pkg.dimensions?.length ?? 0} x ${pkg.dimensions?.width ?? 0} x ${pkg.dimensions?.height ?? 0} ${pkg.dimensions?.unit ?? "cm"}`,
      "Estimated Delivery",
      new Date(pkg.estimatedDelivery).toLocaleDateString(),
    ],
    [
      "Created Date",
      new Date(pkg.createdAt).toLocaleDateString(),
      "Tracking Events",
      pkg.events?.length ?? 0,
    ],
  ];

  rows.forEach(([label1, value1, label2, value2]) => {
    const h1 = field(label1, value1, margin, y);
    const h2 = field(label2, value2, 108, y);
    y += Math.max(h1, h2) + 2;
  });

  y += 2;

  if (y > 245) {
    doc.addPage();
    y = 20;
  }

  y = section("Special Instructions", y);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(50, 60, 75);

  const instructions = doc.splitTextToSize(
    clean(pkg.specialInstructions),
    contentWidth,
  );

  doc.text(instructions, margin, y);
  y += Math.max(12, instructions.length * 5 + 10);

  if (y > 265) {
    doc.addPage();
    y = 25;
  }

  line(y);

  doc.setFont("helvetica", "bold");
  doc.setFontSize(8);
  doc.setTextColor(17, 42, 75);
  doc.text("MERIDIAN CARGO", margin, y + 8);

  doc.setFont("helvetica", "normal");
  doc.setTextColor(110, 120, 135);
  doc.text(
    "Generated electronically. Retain this document for shipment reference.",
    margin,
    y + 14,
  );

  doc.text(
    `Generated: ${new Date().toLocaleString()}`,
    pageWidth - margin,
    y + 8,
    { align: "right" },
  );

  doc.text(
    `Tracking: ${clean(pkg.trackingNumber)}`,
    pageWidth - margin,
    y + 14,
    { align: "right" },
  );

  doc.save(`${pkg.trackingNumber}-waybill.pdf`);
}

// --------------------------------------------------
// Reusable UI
// --------------------------------------------------

function Field({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  required = false,
  min,
  step,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  placeholder?: string;
  required?: boolean;
  min?: string;
  step?: string;
}) {
  const id = label.toLowerCase().replace(/[^a-z0-9]+/g, "-");

  return (
    <div className="min-w-0">
      <label htmlFor={id} className={labelClass}>
        {label}
        {required && <span className="ml-1 text-[#D9B36B]">*</span>}
      </label>

      <input
        id={id}
        type={type}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        required={required}
        min={min}
        step={step}
        className={inputClass}
      />
    </div>
  );
}

function SectionTitle({
  icon: Icon,
  title,
  description,
}: {
  icon: typeof Package;
  title: string;
  description: string;
}) {
  return (
    <div className="mb-6 flex items-center gap-3 border-b border-white/10 pb-5">
      <div className="rounded-xl border border-[#C6A15B]/20 bg-[#C6A15B]/10 p-3">
        <Icon className="h-5 w-5 text-[#D9B36B]" />
      </div>

      <div>
        <h2 className="text-lg font-bold text-white">{title}</h2>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
    </div>
  );
}

function FormCard({ children }: { children: React.ReactNode }) {
  return (
    <Card className="border border-white/[0.07] bg-[#17243A] p-5 shadow-xl shadow-black/10 sm:p-7">
      {children}
    </Card>
  );
}

// --------------------------------------------------
// Main page
// --------------------------------------------------

export default function AdminPackageFormPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { packages, loading, createPackage, updatePackage, refreshPackages } =
    usePackages();

  const isEditing = Boolean(id);

  const pkg = id
    ? packages.find((item) => String(item.id) === String(id))
    : undefined;

  const [form, setForm] = useState<FormState>(() => makeForm(pkg));
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [savedPackage, setSavedPackage] = useState<CargoPackage | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (pkg) {
      setForm(makeForm(pkg));
    }

    setError("");
    setSuccess("");
    setSavedPackage(null);
  }, [id, pkg?.id]);

  // Customer suggestions from existing package records.
  // This is only a convenience, not a complete customer directory.
  const customerOptions = useMemo(() => {
    const customers = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        phone: string;
      }
    >();

    packages.forEach((item) => {
      if (!item.customerId) return;

      customers.set(String(item.customerId), {
        id: String(item.customerId),
        name: item.senderName,
        email: item.senderEmail,
        phone: item.senderPhone,
      });
    });

    return Array.from(customers.values());
  }, [packages]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));
  };

  const selectCustomer = (customerId: string) => {
    const selected = customerOptions.find(
      (customer) => customer.id === customerId,
    );

    setForm((current) => ({
      ...current,
      customerId,
      senderName: selected?.name ?? current.senderName,
      senderEmail: selected?.email ?? current.senderEmail,
      senderPhone: selected?.phone ?? current.senderPhone,
    }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setSavedPackage(null);

    if (!form.customerId.trim()) {
      setError("Please enter or select the customer's account ID.");
      return;
    }

    if (
      !form.senderName.trim() ||
      !form.senderEmail.trim() ||
      !form.receiverName.trim() ||
      !form.receiverPhone.trim()
    ) {
      setError("Please complete the required sender and receiver details.");
      return;
    }

    if (!form.origin.trim() || !form.destination.trim()) {
      setError("Please enter both shipment origin and destination.");
      return;
    }

    if (
      form.origin.trim().toLowerCase() === form.destination.trim().toLowerCase()
    ) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    const weight = Number(form.weight);
    const cost = Number(form.estimatedCost);

    if (!Number.isFinite(weight) || weight <= 0) {
      setError("Package weight must be greater than zero.");
      return;
    }

    if (!Number.isFinite(cost) || cost < 0) {
      setError("Please enter a valid estimated cost.");
      return;
    }

    if (!form.estimatedDelivery) {
      setError("Please select an estimated delivery date.");
      return;
    }

    const deliveryDate = new Date(`${form.estimatedDelivery}T12:00:00`);

    if (Number.isNaN(deliveryDate.getTime())) {
      setError("Please enter a valid delivery date.");
      return;
    }

    const packageData = {
      customerId: form.customerId.trim(),

      senderName: form.senderName.trim(),
      senderEmail: form.senderEmail.trim(),
      senderPhone: form.senderPhone.trim(),

      receiverName: form.receiverName.trim(),
      receiverEmail: form.receiverEmail.trim(),
      receiverPhone: form.receiverPhone.trim(),

      origin: form.origin.trim(),
      destination: form.destination.trim(),

      method: form.method,
      description: form.description.trim(),

      weight,

      dimensions: {
        length: Number(form.length) || 0,
        width: Number(form.width) || 0,
        height: Number(form.height) || 0,
        unit: "cm" as const,
      },

      specialInstructions: form.specialInstructions.trim(),
      status: form.status,

      estimatedCost: cost,
      estimatedDelivery: deliveryDate.toISOString(),
    };

    setSaving(true);

    try {
      let result: CargoPackage;

      if (isEditing) {
        if (!pkg) {
          throw new Error("The package could not be found.");
        }

        await updatePackage(pkg.id, packageData);

        await refreshPackages();

        result = {
          ...pkg,
          ...packageData,
        };

        setSuccess("Package details have been updated successfully.");
      } else {
        // The backend generates the ID and tracking number.
        result = await createPackage(
          packageData as Omit<
            CargoPackage,
            "id" | "trackingNumber" | "createdAt"
          >,
        );

        setSuccess("The new shipment has been created successfully.");
      }

      setSavedPackage(result);

      downloadPackagePdf(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to save this package. Please try again.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (isEditing && !pkg && loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <div className="text-center">
          <Loader2 className="mx-auto h-9 w-9 animate-spin text-[#D9B36B]" />
          <p className="mt-3 text-sm text-slate-400">Loading package...</p>
        </div>
      </div>
    );
  }

  if (isEditing && !pkg) {
    return (
      <FormCard>
        <div className="py-10 text-center">
          <Package className="mx-auto h-12 w-12 text-[#D9B36B]" />
          <h2 className="mt-4 text-xl font-bold text-white">
            Package not found
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            This package may have been removed or is not available.
          </p>
          <Button
            to={`${ADMIN_PATH}/packages`}
            variant="secondary"
            className="mt-6">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to packages
          </Button>
        </div>
      </FormCard>
    );
  }

  return (
    <div className="min-w-0 space-y-7 pb-10">
      <PageHeader
        title={isEditing ? "Edit Shipment" : "Create New Shipment"}
        subtitle={
          isEditing
            ? "Update shipment information and regenerate its waybill."
            : "Register a shipment, assign it to a customer and generate its waybill."
        }
        actions={
          <Button to={`${ADMIN_PATH}/packages`} variant="secondary" size="sm">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Packages
          </Button>
        }
      />

      {/* Intro banner */}
      <div className="relative overflow-hidden rounded-2xl border border-[#C6A15B]/20 bg-gradient-to-r from-[#17243A] to-[#101B2D] p-5 sm:p-7">
        <div className="pointer-events-none absolute -right-10 -top-20 h-56 w-56 rounded-full bg-[#C6A15B]/10 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="rounded-2xl bg-[#C6A15B]/10 p-4">
              <Package className="h-7 w-7 text-[#D9B36B]" />
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#D9B36B]">
                Meridian Cargo Operations
              </p>
              <h2 className="mt-1 text-xl font-bold text-white sm:text-2xl">
                {isEditing
                  ? "Shipment Management"
                  : "New Shipment Registration"}
              </h2>
              <p className="mt-1 text-sm text-slate-400">
                Secure shipment records and accurate customer assignment.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
            <ShieldCheck className="h-5 w-5" />
            Admin workspace
          </div>
        </div>
      </div>

      {success && savedPackage && (
        <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-5">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-400" />
              <div>
                <h3 className="font-bold text-emerald-300">
                  {isEditing ? "Shipment Updated" : "Shipment Created"}
                </h3>
                <p className="mt-1 text-sm text-white">{success}</p>
                <p className="mt-2 font-mono text-sm font-bold text-[#D9B36B]">
                  {savedPackage.trackingNumber}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadPackagePdf(savedPackage)}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white transition hover:bg-emerald-500">
                <Download className="h-4 w-4" />
                Download Waybill
              </button>

              <Link
                to={`${ADMIN_PATH}/packages/${savedPackage.id}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/15 px-4 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                <FileText className="h-4 w-4" />
                View Shipment
              </Link>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/20 bg-red-500/10 p-4">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-400" />
          <p className="text-sm font-semibold text-red-300">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid min-w-0 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        {/* Main form */}
        <div className="min-w-0 space-y-6">
          <FormCard>
            <SectionTitle
              icon={User}
              title="Customer Assignment"
              description="Assign this shipment to the correct registered customer."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label htmlFor="customerId" className={labelClass}>
                  Customer Account ID *
                </label>

                <input
                  id="customerId"
                  list="meridian-customers"
                  value={form.customerId}
                  onChange={(event) => selectCustomer(event.target.value)}
                  placeholder="Select an existing customer or enter their account ID"
                  required
                  className={inputClass}
                />

                <datalist id="meridian-customers">
                  {customerOptions.map((customer) => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.email}
                    </option>
                  ))}
                </datalist>

                <p className="mt-2 text-xs text-slate-500">
                  Customer suggestions are based on existing shipments. Enter
                  the registered customer ID if they have no previous shipment.
                </p>
              </div>
            </div>
          </FormCard>

          <FormCard>
            <SectionTitle
              icon={Truck}
              title="Shipment Information"
              description="Define the shipment route, freight method and current status."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Origin"
                value={form.origin}
                onChange={(value) => setField("origin", value)}
                placeholder="Lagos, Nigeria"
                required
              />

              <Field
                label="Destination"
                value={form.destination}
                onChange={(value) => setField("destination", value)}
                placeholder="London, United Kingdom"
                required
              />

              <div>
                <label htmlFor="method" className={labelClass}>
                  Freight Method *
                </label>
                <select
                  id="method"
                  value={form.method}
                  onChange={(event) =>
                    setField("method", event.target.value as "air" | "sea")
                  }
                  className={inputClass}>
                  <option value="air">Air Freight</option>
                  <option value="sea">Sea Freight</option>
                </select>
              </div>

              <div>
                <label htmlFor="status" className={labelClass}>
                  Shipment Status *
                </label>
                <select
                  id="status"
                  value={form.status}
                  onChange={(event) =>
                    setField(
                      "status",
                      event.target.value as CargoPackage["status"],
                    )
                  }
                  className={inputClass}>
                  {STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="description" className={labelClass}>
                  Package Description *
                </label>
                <textarea
                  id="description"
                  value={form.description}
                  onChange={(event) =>
                    setField("description", event.target.value)
                  }
                  placeholder="Describe the contents of the shipment..."
                  required
                  rows={3}
                  className={inputClass}
                />
              </div>
            </div>
          </FormCard>

          <FormCard>
            <SectionTitle
              icon={User}
              title="Sender Information"
              description="Details of the person or company sending the shipment."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Sender Name"
                value={form.senderName}
                onChange={(value) => setField("senderName", value)}
                placeholder="Full name"
                required
              />

              <Field
                label="Sender Email"
                type="email"
                value={form.senderEmail}
                onChange={(value) => setField("senderEmail", value)}
                placeholder="sender@example.com"
                required
              />

              <Field
                label="Sender Phone"
                value={form.senderPhone}
                onChange={(value) => setField("senderPhone", value)}
                placeholder="+234..."
                required
              />
            </div>
          </FormCard>

          <FormCard>
            <SectionTitle
              icon={MapPin}
              title="Receiver Information"
              description="Details of the person receiving the shipment."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Receiver Name"
                value={form.receiverName}
                onChange={(value) => setField("receiverName", value)}
                placeholder="Full name"
                required
              />

              <Field
                label="Receiver Email"
                type="email"
                value={form.receiverEmail}
                onChange={(value) => setField("receiverEmail", value)}
                placeholder="receiver@example.com"
              />

              <Field
                label="Receiver Phone"
                value={form.receiverPhone}
                onChange={(value) => setField("receiverPhone", value)}
                placeholder="+44..."
                required
              />
            </div>
          </FormCard>

          <FormCard>
            <SectionTitle
              icon={Ruler}
              title="Package Measurements"
              description="Provide the physical measurements and weight."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Weight (kg)"
                type="number"
                min="0.1"
                step="0.1"
                value={form.weight}
                onChange={(value) => setField("weight", value)}
                placeholder="0.0"
                required
              />

              <Field
                label="Length (cm)"
                type="number"
                min="0"
                value={form.length}
                onChange={(value) => setField("length", value)}
                placeholder="0"
              />

              <Field
                label="Width (cm)"
                type="number"
                min="0"
                value={form.width}
                onChange={(value) => setField("width", value)}
                placeholder="0"
              />

              <Field
                label="Height (cm)"
                type="number"
                min="0"
                value={form.height}
                onChange={(value) => setField("height", value)}
                placeholder="0"
              />
            </div>
          </FormCard>

          <FormCard>
            <SectionTitle
              icon={CalendarDays}
              title="Cost & Delivery"
              description="Set the estimated shipping cost and delivery date."
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                label="Estimated Cost (USD)"
                type="number"
                min="0"
                step="0.01"
                value={form.estimatedCost}
                onChange={(value) => setField("estimatedCost", value)}
                placeholder="0.00"
                required
              />

              <Field
                label="Estimated Delivery"
                type="date"
                value={form.estimatedDelivery}
                onChange={(value) => setField("estimatedDelivery", value)}
                required
              />
            </div>
          </FormCard>

          <FormCard>
            <SectionTitle
              icon={FileText}
              title="Special Instructions"
              description="Include any additional handling or delivery requirements."
            />

            <textarea
              value={form.specialInstructions}
              onChange={(event) =>
                setField("specialInstructions", event.target.value)
              }
              placeholder="Fragile, keep dry, contact receiver before delivery..."
              rows={4}
              className={inputClass}
            />
          </FormCard>
        </div>

        {/* Summary sidebar */}
        <aside className="min-w-0 space-y-6 xl:sticky xl:top-24 xl:self-start">
          <Card className="overflow-hidden border border-white/[0.07] bg-[#17243A] p-0">
            <div className="border-b border-white/10 bg-[#101B2D] p-5">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#D9B36B]">
                Shipment Overview
              </p>
              <h2 className="mt-2 text-xl font-bold text-white">
                Package Summary
              </h2>
            </div>

            <div className="space-y-5 p-5">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">Freight method</span>
                <span className="flex items-center gap-2 text-sm font-bold text-white">
                  {form.method === "air" ? (
                    <Plane className="h-4 w-4 text-[#D9B36B]" />
                  ) : (
                    <Ship className="h-4 w-4 text-[#D9B36B]" />
                  )}
                  {form.method === "air" ? "Air Freight" : "Sea Freight"}
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">Current status</span>
                <StatusBadge status={form.status} />
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">Weight</span>
                <span className="text-sm font-bold text-white">
                  {form.weight || "0"} kg
                </span>
              </div>

              <div className="flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">Estimated cost</span>
                <span className="text-sm font-bold text-[#D9B36B]">
                  ${Number(form.estimatedCost || 0).toFixed(2)}
                </span>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                  Shipment Route
                </p>

                <div className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span className="h-3 w-3 rounded-full border-2 border-[#D9B36B] bg-transparent" />
                    <span className="my-1 h-9 w-px border-l border-dashed border-slate-600" />
                    <span className="h-3 w-3 rounded-full bg-[#D9B36B]" />
                  </div>

                  <div className="min-w-0 flex-1 space-y-6">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-500">
                        Origin
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-white">
                        {form.origin || "Not specified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-500">
                        Destination
                      </p>
                      <p className="mt-1 break-words text-sm font-semibold text-white">
                        {form.destination || "Not specified"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="border-t border-white/10 pt-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Estimated Delivery
                </p>
                <div className="mt-2 flex items-center gap-2 text-sm font-bold text-white">
                  <CalendarDays className="h-4 w-4 text-[#D9B36B]" />
                  {form.estimatedDelivery
                    ? new Date(
                        `${form.estimatedDelivery}T12:00:00`,
                      ).toLocaleDateString()
                    : "Not selected"}
                </div>
              </div>
            </div>
          </Card>

          <Card className="border border-[#C6A15B]/20 bg-[#C6A15B]/[0.06] p-5">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-[#C6A15B]/10 p-3">
                <Package className="h-5 w-5 text-[#D9B36B]" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-400">
                  Tracking Number
                </p>
                <p className="mt-1 break-all font-mono text-sm font-bold text-white">
                  {pkg?.trackingNumber ?? "Generated by backend"}
                </p>
              </div>
            </div>
          </Card>

          <Card className="border border-white/[0.07] bg-[#17243A] p-5">
            <h3 className="text-base font-bold text-white">
              {isEditing ? "Update Shipment" : "Register Shipment"}
            </h3>

            <p className="mt-2 text-xs leading-relaxed text-slate-400">
              {isEditing
                ? "Save your changes to update the existing shipment. Its tracking number remains unchanged."
                : "Create the shipment in the database. The backend will generate its tracking number and ID."}
            </p>

            <button
              type="submit"
              disabled={saving}
              className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#C6A15B] px-5 py-3.5 text-sm font-extrabold text-[#101B2D] transition hover:bg-[#D9B36B] disabled:cursor-not-allowed disabled:opacity-60">
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving
                ? "Saving Shipment..."
                : isEditing
                  ? "Save Changes"
                  : "Create Shipment"}
            </button>

            {savedPackage && (
              <button
                type="button"
                onClick={() => downloadPackagePdf(savedPackage)}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/10">
                <Download className="h-4 w-4" />
                Download Waybill Again
              </button>
            )}

            <p className="mt-4 text-center text-[11px] text-slate-500">
              <ShieldCheck className="mr-1 inline h-3.5 w-3.5" />
              Secure administrator operation
            </p>
          </Card>
        </aside>
      </form>
    </div>
  );
}
