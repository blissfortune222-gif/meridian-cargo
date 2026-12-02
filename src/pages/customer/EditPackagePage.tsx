import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useParams, Link, Navigate } from "react-router-dom";

import {
  ArrowLeft,
  Package,
  User,
  MapPin,
  Save,
  CheckCircle2,
  AlertCircle,
  FileText,
  Clock,
  ShieldCheck,
  Truck,
  X,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";

import { usePackages } from "@/contexts/PackageContext";
import { useAuth } from "@/contexts/AuthContext";

type FormState = {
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
};

const initialForm: FormState = {
  senderName: "",
  senderEmail: "",
  senderPhone: "",
  receiverName: "",
  receiverEmail: "",
  receiverPhone: "",
  origin: "",
  destination: "",
  method: "air",
  description: "",
  weight: "",
  length: "",
  width: "",
  height: "",
  specialInstructions: "",
};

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
      <label
        htmlFor={id}
        className="mb-2 block text-sm font-bold text-navy-900">
        {label}
        {required && <span className="ml-1 text-red-500">*</span>}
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
        className="w-full min-w-0 rounded-lg border border-navy-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 outline-none transition placeholder:text-charcoal-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/10"
      />
    </div>
  );
}

function FormSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof Package;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <Card className="min-w-0 p-5 sm:p-7">
      <div className="mb-6 flex items-center gap-3">
        <div className="rounded-xl bg-gold-50 p-3">
          <Icon className="h-5 w-5 text-gold-700" />
        </div>

        <div>
          <h2 className="font-display text-lg font-bold text-navy-900">
            {title}
          </h2>

          <p className="mt-1 text-xs font-medium text-charcoal-600">
            {description}
          </p>
        </div>
      </div>

      {children}
    </Card>
  );
}

export default function EditPackagePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { user } = useAuth();
  const { packages, updatePackage } = usePackages();

  const pkg = packages.find((item) => item.id === id);

  // Only this email is treated as administrator.
  const isAdmin = user?.email?.trim().toLowerCase() === "admin@gmail.com";

  const [form, setForm] = useState<FormState>(initialForm);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  // Check whether the package belongs to the signed-in customer.
  const ownsPackage =
    !!user &&
    !!pkg &&
    (pkg.customerId === user.id ||
      (!!user.email &&
        pkg.senderEmail?.trim().toLowerCase() ===
          user.email.trim().toLowerCase()));

  // Admin can edit every package; customers can edit only their own.
  const canEditPackage = isAdmin || ownsPackage;

  // Populate the form when the selected package changes.
  useEffect(() => {
    if (!pkg) return;

    setForm({
      senderName: pkg.senderName || "",
      senderEmail: pkg.senderEmail || "",
      senderPhone: pkg.senderPhone || "",

      receiverName: pkg.receiverName || "",
      receiverEmail: pkg.receiverEmail || "",
      receiverPhone: pkg.receiverPhone || "",

      origin: pkg.origin || "",
      destination: pkg.destination || "",
      method: pkg.method || "air",

      description: pkg.description || "",
      weight: String(pkg.weight ?? ""),
      length: String(pkg.dimensions.length ?? ""),
      width: String(pkg.dimensions.width ?? ""),
      height: String(pkg.dimensions.height ?? ""),

      specialInstructions: pkg.specialInstructions || "",
    });

    setSaved(false);
    setError("");
  }, [pkg]);

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({
      ...current,
      [key]: value,
    }));

    setSaved(false);
    setError("");
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!pkg || !canEditPackage || saving) return;

    setError("");
    setSaved(false);

    if (!form.origin.trim() || !form.destination.trim()) {
      setError("Please enter both the origin and destination.");
      return;
    }

    if (
      form.origin.trim().toLowerCase() === form.destination.trim().toLowerCase()
    ) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    if (!form.description.trim()) {
      setError("Please enter a package description.");
      return;
    }

    if (!Number.isFinite(Number(form.weight)) || Number(form.weight) <= 0) {
      setError("Please enter a valid package weight.");
      return;
    }

    if (
      [form.length, form.width, form.height].some(
        (value) => !Number.isFinite(Number(value)) || Number(value) < 0,
      )
    ) {
      setError("Please enter valid package dimensions.");
      return;
    }

    if (
      !form.senderName.trim() ||
      !form.receiverName.trim() ||
      !form.senderEmail.trim() ||
      !form.senderPhone.trim() ||
      !form.receiverPhone.trim()
    ) {
      setError("Please complete all required contact fields.");
      return;
    }

    setSaving(true);

    try {
      updatePackage(pkg.id, {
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
        weight: Number(form.weight),

        dimensions: {
          length: Number(form.length),
          width: Number(form.width),
          height: Number(form.height),
          unit: "cm",
        },

        specialInstructions: form.specialInstructions.trim(),
      });

      setSaved(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch {
      setError("Unable to save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  };

  const closeEditor = () => {
    navigate(`/dashboard/packages/${pkg?.id}`);
  };

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!pkg) {
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <Package className="mx-auto h-12 w-12 text-gold-600" />

        <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
          Package not found
        </h2>

        <p className="mt-2 text-sm text-charcoal-600">
          The shipment you are trying to edit could not be found.
        </p>

        <Button to="/dashboard/packages" variant="secondary" className="mt-6">
          <ArrowLeft className="h-4 w-4" />
          Back to Packages
        </Button>
      </Card>
    );
  }

  if (!canEditPackage) {
    return (
      <Card className="mx-auto max-w-lg p-10 text-center">
        <ShieldCheck className="mx-auto h-12 w-12 text-red-500" />

        <h2 className="mt-4 font-display text-xl font-bold text-navy-900">
          Access Denied
        </h2>

        <p className="mt-2 text-sm text-charcoal-600">
          You cannot edit another customer's shipment.
        </p>

        <Button to="/dashboard/packages" variant="secondary" className="mt-6">
          Back to My Packages
        </Button>
      </Card>
    );
  }

  // Complete package editor shared by admins and customers.
  const editorContent = (
    <div className="min-w-0 space-y-6">
      <PageHeader
        title={isAdmin ? "Edit Customer Package" : "Edit Package"}
        subtitle={`Update shipment information for ${pkg.trackingNumber}.`}
        actions={
          !isAdmin ? (
            <Button
              to={`/dashboard/packages/${pkg.id}`}
              variant="secondary"
              size="sm">
              <ArrowLeft className="h-4 w-4" />
              Back to Details
            </Button>
          ) : undefined
        }
      />

      {saved && (
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-emerald-200 bg-emerald-50 p-5 sm:flex-row sm:items-center">
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-emerald-600" />

            <div>
              <h3 className="font-bold text-emerald-800">
                Package updated successfully!
              </h3>

              <p className="mt-1 text-sm font-medium text-emerald-700">
                The shipment details have been saved.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={closeEditor}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-700">
            View Package
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4">
          <AlertCircle className="h-5 w-5 shrink-0 text-red-600" />

          <p className="text-sm font-semibold text-red-700">{error}</p>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        className="grid min-w-0 gap-6 xl:grid-cols-3">
        {/* Main Form */}
        <div className="min-w-0 space-y-6 xl:col-span-2">
          <FormSection
            icon={User}
            title="Sender Information"
            description="Update the sender's contact information.">
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              <Field
                label="Sender Name"
                value={form.senderName}
                onChange={(value) => setField("senderName", value)}
                required
              />

              <Field
                label="Sender Email"
                type="email"
                value={form.senderEmail}
                onChange={(value) => setField("senderEmail", value)}
                required
              />

              <Field
                label="Sender Phone"
                type="tel"
                value={form.senderPhone}
                onChange={(value) => setField("senderPhone", value)}
                required
              />
            </div>
          </FormSection>

          <FormSection
            icon={MapPin}
            title="Receiver Information"
            description="Update the person receiving the shipment.">
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              <Field
                label="Receiver Name"
                value={form.receiverName}
                onChange={(value) => setField("receiverName", value)}
                required
              />

              <Field
                label="Receiver Email"
                type="email"
                value={form.receiverEmail}
                onChange={(value) => setField("receiverEmail", value)}
              />

              <Field
                label="Receiver Phone"
                type="tel"
                value={form.receiverPhone}
                onChange={(value) => setField("receiverPhone", value)}
                required
              />
            </div>
          </FormSection>

          <FormSection
            icon={Truck}
            title="Shipment Route"
            description="Update the origin, destination and delivery method.">
            <div className="grid min-w-0 gap-5 sm:grid-cols-2">
              <Field
                label="Origin"
                value={form.origin}
                onChange={(value) => setField("origin", value)}
                required
              />

              <Field
                label="Destination"
                value={form.destination}
                onChange={(value) => setField("destination", value)}
                required
              />

              <div>
                <label
                  htmlFor="edit-method"
                  className="mb-2 block text-sm font-bold text-navy-900">
                  Shipping Method
                </label>

                <select
                  id="edit-method"
                  value={form.method}
                  onChange={(event) =>
                    setField("method", event.target.value as "air" | "sea")
                  }
                  className="w-full rounded-lg border border-navy-200 bg-white px-4 py-3 text-sm font-semibold text-navy-900 outline-none focus:border-gold-500">
                  <option value="air">Air Freight</option>
                  <option value="sea">Sea Freight</option>
                </select>
              </div>
            </div>
          </FormSection>

          <FormSection
            icon={Package}
            title="Package Details"
            description="Update the package description and measurements.">
            <div className="space-y-5">
              <div>
                <label
                  htmlFor="edit-description"
                  className="mb-2 block text-sm font-bold text-navy-900">
                  Package Description
                </label>

                <textarea
                  id="edit-description"
                  value={form.description}
                  onChange={(event) =>
                    setField("description", event.target.value)
                  }
                  rows={3}
                  required
                  className="w-full resize-y rounded-lg border border-navy-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 outline-none focus:border-gold-500"
                />
              </div>

              <div className="grid min-w-0 grid-cols-1 gap-5 min-[420px]:grid-cols-2">
                <Field
                  label="Weight (kg)"
                  type="number"
                  min="0.1"
                  step="0.1"
                  value={form.weight}
                  onChange={(value) => setField("weight", value)}
                  required
                />

                <Field
                  label="Length (cm)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.length}
                  onChange={(value) => setField("length", value)}
                />

                <Field
                  label="Width (cm)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.width}
                  onChange={(value) => setField("width", value)}
                />

                <Field
                  label="Height (cm)"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.height}
                  onChange={(value) => setField("height", value)}
                />
              </div>
            </div>
          </FormSection>

          <FormSection
            icon={FileText}
            title="Special Instructions"
            description="Add handling or delivery instructions.">
            <textarea
              value={form.specialInstructions}
              onChange={(event) =>
                setField("specialInstructions", event.target.value)
              }
              placeholder="e.g. Fragile, keep dry, call before delivery..."
              rows={4}
              className="w-full resize-y rounded-lg border border-navy-200 bg-white px-4 py-3 text-sm font-medium text-navy-900 outline-none placeholder:text-charcoal-400 focus:border-gold-500"
            />
          </FormSection>
        </div>

        {/* Sidebar */}
        <div className="min-w-0 space-y-6">
          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Current Shipment
            </h2>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-charcoal-500">
                  Tracking Number
                </p>

                <p className="mt-2 break-all font-mono text-sm font-bold text-gold-700">
                  {pkg.trackingNumber}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-bold uppercase tracking-wide text-charcoal-500">
                  Current Status
                </p>

                <StatusBadge status={pkg.status} />
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-charcoal-500">
                  Estimated Cost
                </p>

                <p className="mt-2 text-xl font-extrabold text-navy-900">
                  $
                  {pkg.estimatedCost.toLocaleString("en-US", {
                    minimumFractionDigits: 2,
                  })}
                </p>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wide text-charcoal-500">
                  Estimated Delivery
                </p>

                <p className="mt-2 flex items-center gap-2 text-sm font-bold text-navy-900">
                  <Clock className="h-4 w-4 text-gold-600" />
                  {new Date(pkg.estimatedDelivery).toLocaleDateString()}
                </p>
              </div>
            </div>
          </Card>

          <Card className="border-gold-200 bg-gold-50 p-5 sm:p-6">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-gold-700" />

              <h3 className="text-sm font-bold text-navy-900">
                Important Information
              </h3>
            </div>

            <ul className="mt-4 space-y-3 text-xs font-medium leading-relaxed text-charcoal-700">
              <li>Tracking number cannot be changed.</li>
              <li>Shipment status is managed separately.</li>
              <li>Estimated cost and delivery date are unchanged.</li>
              <li>Changes will update the shipment details.</li>
            </ul>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="font-display text-lg font-bold text-navy-900">
              Save Your Changes
            </h2>

            <p className="mt-2 text-sm font-medium leading-relaxed text-charcoal-600">
              Review the shipment information before saving.
            </p>

            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={saving}
              className="mt-5 w-full justify-center">
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Changes"}
            </Button>

            <button
              type="button"
              onClick={closeEditor}
              className="mt-3 flex w-full items-center justify-center rounded-lg border border-navy-200 px-4 py-3 text-sm font-bold text-navy-800 transition hover:bg-navy-50">
              Cancel
            </button>
          </Card>
        </div>
      </form>
    </div>
  );

  // ADMIN VIEW: Render the editor inside a modal.
  if (isAdmin) {
    return (
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/70 p-2 backdrop-blur-sm sm:p-5"
        role="dialog"
        aria-modal="true"
        aria-labelledby="admin-edit-title">
        <div className="relative flex max-h-[96vh] w-full max-w-7xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
          {/* Modal Header */}
          <div className="flex shrink-0 items-center justify-between border-b border-navy-100 bg-white px-5 py-4 sm:px-7">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="rounded-md bg-gold-50 px-2 py-1 text-[10px] font-extrabold uppercase tracking-wider text-gold-700">
                  Administrator
                </span>
              </div>

              <h2
                id="admin-edit-title"
                className="mt-2 font-display text-lg font-bold text-navy-900 sm:text-xl">
                Edit Customer Package
              </h2>

              <p className="mt-1 truncate text-xs font-medium text-charcoal-500">
                {pkg.trackingNumber}
              </p>
            </div>

            <button
              type="button"
              onClick={closeEditor}
              className="ml-3 shrink-0 rounded-lg border border-navy-200 p-2 text-navy-700 transition hover:bg-navy-50"
              aria-label="Close edit modal">
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="overflow-y-auto p-3 sm:p-6 lg:p-8">
            {editorContent}
          </div>
        </div>
      </div>
    );
  }

  // CUSTOMER VIEW: Render the normal edit page.
  return editorContent;
}
