import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import { useNavigate } from "react-router-dom";

import {
  Plane,
  Ship,
  PackagePlus,
  CheckCircle2,
  Loader2,
  Plus,
  Trash2,
  Package,
  Users,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { Input, Textarea } from "@/components/FormField";

import { useAuth } from "@/contexts/AuthContext";
import type { ShippingMethod } from "@/types";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

const CREATE_PACKAGE_MUTATION = `
  mutation CreatePackage($input: CreatePackageInput!) {
    createPackage(input: $input) {
      id
      trackingNumber
    }
  }
`;

const CUSTOMERS_QUERY = `
  query Customers($page: Int!, $limit: Int!, $search: String) {
    customers(page: $page, limit: $limit, search: $search) {
      items {
        id
        name
        email
        company
        phone
        country
        isActive
      }
      total
      page
      limit
    }
  }
`;

const LOCATIONS = [
  "Port Harcourt, Nigeria",
  "Lagos, Nigeria",
  "Abuja, Nigeria",
  "Kano, Nigeria",
  "Enugu, Nigeria",
  "Owerri, Nigeria",
  "Benin City, Nigeria",
  "Warri, Nigeria",
  "Calabar, Nigeria",
  "Uyo, Nigeria",
  "Accra, Ghana",
  "Nairobi, Kenya",
  "Johannesburg, South Africa",
  "London, United Kingdom",
  "Manchester, United Kingdom",
  "New York, United States",
  "Houston, United States",
  "Toronto, Canada",
  "Dubai, United Arab Emirates",
  "Doha, Qatar",
  "Riyadh, Saudi Arabia",
  "Beijing, China",
  "Shanghai, China",
  "Guangzhou, China",
  "Hong Kong",
  "Singapore",
  "Tokyo, Japan",
  "Mumbai, India",
];

interface PackageItem {
  id: number;
  description: string;
  quantity: string;
}

interface Customer {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  country?: string | null;
  isActive: boolean;
}

interface CreatedPackage {
  id: string;
  trackingNumber: string;
}

interface GraphQLError {
  message: string;
}

interface CreatePackageResponse {
  data?: {
    createPackage?: CreatedPackage;
  };
  errors?: GraphQLError[];
}

interface CustomersResponse {
  data?: {
    customers?: {
      items: Customer[];
      total: number;
      page: number;
      limit: number;
    };
  };
  errors?: GraphQLError[];
}

const emptyForm = {
  senderName: "",
  senderEmail: "",
  senderPhone: "",
  receiverName: "",
  receiverEmail: "",
  receiverPhone: "",
  origin: "",
  destination: "",
  weight: "",
  length: "",
  width: "",
  height: "",
  specialInstructions: "",
};

const cardStyle =
  "!rounded-2xl !border !border-slate-700 !bg-gray-900 !text-slate-100 shadow-xl shadow-black/10";

const sectionTitle =
  "font-display text-lg font-semibold tracking-tight text-white";

const fieldLabel = "mb-2 block text-sm font-semibold text-slate-200";

const selectStyle =
  "w-full rounded-xl border border-slate-700 bg-slate-800 px-4 py-3 text-sm font-medium text-white outline-none transition focus:border-sky-500 focus:ring-4 focus:ring-sky-500/15";

export default function CreatePackagePage({
  role = "customer",
}: {
  role?: "customer" | "admin";
}) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    ...emptyForm,
    senderName: role === "customer" ? (user?.name ?? "") : "",
    senderEmail: role === "customer" ? (user?.email ?? "") : "",
    senderPhone: role === "customer" ? (user?.phone ?? "") : "",
  });

  const [method, setMethod] = useState<ShippingMethod>("AIR");

  const [packageItems, setPackageItems] = useState<PackageItem[]>([
    { id: 1, description: "", quantity: "1" },
  ]);

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState("");
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [customerError, setCustomerError] = useState("");

  const [created, setCreated] = useState<CreatedPackage | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Load customers for administrators.
  useEffect(() => {
    if (role !== "admin") return;

    let cancelled = false;

    const loadCustomers = async () => {
      setLoadingCustomers(true);
      setCustomerError("");

      try {
        const response = await fetch(GRAPHQL_URL, {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            query: CUSTOMERS_QUERY,
            variables: {
              page: 1,
              limit: 100,
              search: null,
            },
          }),
        });

        const result: CustomersResponse = await response.json();

        if (!response.ok) {
          throw new Error(
            result.errors?.[0]?.message ||
              `Unable to load customers. Status: ${response.status}`,
          );
        }

        if (result.errors?.length) {
          throw new Error(result.errors[0].message);
        }

        const items = result.data?.customers?.items;

        if (!Array.isArray(items)) {
          throw new Error("The server did not return a valid customer list.");
        }

        if (!cancelled) {
          setCustomers(items);
        }
      } catch (err) {
        if (!cancelled) {
          setCustomerError(
            err instanceof Error ? err.message : "Unable to load customers.",
          );
        }
      } finally {
        if (!cancelled) {
          setLoadingCustomers(false);
        }
      }
    };

    loadCustomers();

    return () => {
      cancelled = true;
    };
  }, [role]);

  // Automatically fill sender details for customer accounts.
  useEffect(() => {
    if (role !== "customer" || !user) return;

    setForm((current) => ({
      ...current,
      senderName: current.senderName || user.name || "",
      senderEmail: current.senderEmail || user.email || "",
      senderPhone: current.senderPhone || user.phone || "",
    }));
  }, [role, user]);

  const set =
    (key: keyof typeof form) =>
    (
      event: ChangeEvent<
        HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
      >,
    ) => {
      setForm((current) => ({
        ...current,
        [key]: event.target.value,
      }));

      setError("");
    };

  // Selecting a customer fills receiver information.
  const handleCustomerChange = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setError("");

    const customer = customers.find(
      (item) => String(item.id) === String(customerId),
    );

    if (!customer) {
      setForm((current) => ({
        ...current,
        receiverName: "",
        receiverEmail: "",
        receiverPhone: "",
      }));
      return;
    }

    setForm((current) => ({
      ...current,
      receiverName: customer.name || "",
      receiverEmail: customer.email || "",
      receiverPhone: customer.phone || "",
    }));
  };

  const addPackageItem = () => {
    setPackageItems((current) => [
      ...current,
      {
        id: Date.now() + Math.floor(Math.random() * 1000),
        description: "",
        quantity: "1",
      },
    ]);

    setError("");
  };

  const removePackageItem = (id: number) => {
    setPackageItems((current) =>
      current.length > 1 ? current.filter((item) => item.id !== id) : current,
    );

    setError("");
  };

  const updatePackageItem = (
    id: number,
    field: "description" | "quantity",
    value: string,
  ) => {
    setPackageItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, [field]: value } : item,
      ),
    );

    setError("");
  };

  const resetForm = () => {
    setForm({
      ...emptyForm,
      senderName: role === "customer" ? (user?.name ?? "") : "",
      senderEmail: role === "customer" ? (user?.email ?? "") : "",
      senderPhone: role === "customer" ? (user?.phone ?? "") : "",
    });

    setSelectedCustomerId("");
    setPackageItems([{ id: 1, description: "", quantity: "1" }]);
    setMethod("AIR");
    setCreated(null);
    setError("");
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");

    if (submitting) return;

    if (!user) {
      setError("You must be logged in to create a package.");
      return;
    }

    if (role === "admin" && !selectedCustomerId) {
      setError("Please select the customer this package belongs to.");
      return;
    }

    const requiredFields = [
      form.senderName,
      form.senderEmail,
      form.senderPhone,
      form.receiverName,
      form.receiverEmail,
      form.receiverPhone,
      form.origin,
      form.destination,
      form.weight,
    ];

    if (requiredFields.some((value) => !value.trim())) {
      setError("Please complete all required fields.");
      return;
    }

    if (form.origin === form.destination) {
      setError("Origin and destination cannot be the same.");
      return;
    }

    const weight = Number(form.weight);
    const length = Number(form.length) || 0;
    const width = Number(form.width) || 0;
    const height = Number(form.height) || 0;

    if (!Number.isFinite(weight) || weight <= 0) {
      setError("Please enter a valid weight greater than zero.");
      return;
    }

    if (
      !Number.isFinite(length) ||
      !Number.isFinite(width) ||
      !Number.isFinite(height) ||
      length < 0 ||
      width < 0 ||
      height < 0
    ) {
      setError("Please enter valid package dimensions.");
      return;
    }

    if (
      packageItems.some(
        (item) =>
          !item.description.trim() ||
          !Number.isInteger(Number(item.quantity)) ||
          Number(item.quantity) < 1,
      )
    ) {
      setError("Please enter a valid description and quantity for every item.");
      return;
    }

    setSubmitting(true);

    try {
      const description = packageItems
        .map(
          (item, index) =>
            `${index + 1}. ${item.description.trim()} (Quantity: ${Number(
              item.quantity,
            )})`,
        )
        .join("; ");

      const input: Record<string, unknown> = {
        senderName: form.senderName.trim(),
        senderEmail: form.senderEmail.trim(),
        senderPhone: form.senderPhone.trim(),

        receiverName: form.receiverName.trim(),
        receiverEmail: form.receiverEmail.trim(),
        receiverPhone: form.receiverPhone.trim(),

        origin: form.origin,
        destination: form.destination,

        method: method.toUpperCase(),
        description,
        weight,

        dimensions: {
          length,
          width,
          height,
          unit: "cm",
        },

        specialInstructions: form.specialInstructions.trim(),
      };

      if (role === "admin") {
        input.customerId = selectedCustomerId;
      }

      console.log("[Create Package] Submitted input:", input);

      const response = await fetch(GRAPHQL_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: CREATE_PACKAGE_MUTATION,
          variables: { input },
        }),
      });

      const result: CreatePackageResponse = await response.json();

      if (!response.ok) {
        throw new Error(
          result.errors?.[0]?.message ||
            `Request failed with status ${response.status}.`,
        );
      }

      if (result.errors?.length) {
        throw new Error(result.errors[0].message);
      }

      const pkg = result.data?.createPackage;

      if (!pkg?.id || !pkg?.trackingNumber) {
        throw new Error(
          "Package creation failed. The server did not return package details.",
        );
      }

      setCreated({
        id: pkg.id,
        trackingNumber: pkg.trackingNumber,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to create package. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Success screen.
  if (created) {
    const selectedCustomer = customers.find(
      (customer) => customer.id === selectedCustomerId,
    );

    const packageDetailsPath =
      role === "admin"
        ? `/admin/packages/${created.id}`
        : `/dashboard/packages/${created.id}`;

    return (
      <div className="font-sans">
        <Card
          className={`${cardStyle} mx-auto max-w-lg p-8 text-center sm:p-10`}>
          <CheckCircle2 className="mx-auto h-14 w-14 text-emerald-400" />

          <h2 className="mt-5 text-2xl font-bold tracking-tight text-white">
            Package created
          </h2>

          <p className="mt-3 text-sm leading-6 text-slate-300">
            Your tracking number is{" "}
            <span className="font-mono font-bold text-amber-300">
              {created.trackingNumber}
            </span>
            .
          </p>

          {role === "admin" && (
            <p className="mt-3 text-sm text-slate-300">
              This package has been assigned to{" "}
              <strong className="text-white">
                {selectedCustomer?.name || "the selected customer"}
              </strong>
              .
            </p>
          )}

          <p className="mt-3 text-sm text-slate-400">
            Your shipping fee will be confirmed by our administration team.
          </p>

          <div className="mt-7 flex flex-wrap justify-center gap-3">
            {/* <Button
              variant="primary"
              onClick={() => navigate(packageDetailsPath)}>
              View Package
            </Button> */}

            <Button variant="secondary" onClick={resetForm}>
              Create Another
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div
      className="space-y-6 font-sans antialiased text-black
        [&_input]:!border-slate-700
        [&_input]:!bg-slate-800
        [&_input]:!text-white
        [&_input]:placeholder:!text-slate-500
        [&_textarea]:!border-slate-700
        [&_textarea]:!bg-slate-800
        [&_textarea]:!text-white
        [&_textarea]:placeholder:!text-slate-500
        [&_label]:!text-slate-200">
      <PageHeader
        title="Create Package"
        subtitle="Tell us about your shipment and submit your booking request."
      />

      <form onSubmit={handleSubmit} className="grid gap-6 xl:grid-cols-3">
        <div className="space-y-6 xl:col-span-2">
          {/* Admin customer assignment */}
          {role === "admin" && (
            <Card className={`${cardStyle} p-6 sm:p-8`}>
              <div className="mb-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 text-sky-300">
                  <Users className="h-5 w-5" />
                </span>

                <div>
                  <h2 className={sectionTitle}>Assign Package to Customer</h2>

                  <p className="mt-1 text-sm text-slate-400">
                    Select the customer who should see this shipment in their
                    dashboard.
                  </p>
                </div>
              </div>

              <label htmlFor="package-customer" className={fieldLabel}>
                Select Customer
              </label>

              <select
                id="package-customer"
                required
                value={selectedCustomerId}
                onChange={(event) => handleCustomerChange(event.target.value)}
                disabled={loadingCustomers}
                className={selectStyle}>
                <option value="">
                  {loadingCustomers
                    ? "Loading customers..."
                    : "Choose a customer"}
                </option>

                {customers.map((customer) => (
                  <option
                    key={customer.id}
                    value={customer.id}
                    disabled={!customer.isActive}>
                    {customer.name} — {customer.email}
                    {!customer.isActive ? " (Inactive)" : ""}
                  </option>
                ))}
              </select>

              {customerError && (
                <p className="mt-3 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                  {customerError}
                </p>
              )}

              {!loadingCustomers &&
                !customerError &&
                customers.length === 0 && (
                  <p className="mt-3 text-sm text-slate-400">
                    No customers were found.
                  </p>
                )}

              {selectedCustomerId && (
                <div className="mt-4 rounded-xl border border-sky-500/20 bg-sky-500/10 p-4">
                  <p className="text-xs font-bold uppercase tracking-wider text-sky-300">
                    Selected customer
                  </p>

                  {(() => {
                    const customer = customers.find(
                      (item) => item.id === selectedCustomerId,
                    );

                    if (!customer) return null;

                    return (
                      <div className="mt-2">
                        <p className="font-semibold text-white">
                          {customer.name}
                        </p>

                        <p className="text-sm text-slate-300">
                          {customer.email}
                        </p>

                        {customer.company && (
                          <p className="mt-1 text-xs text-slate-400">
                            {customer.company}
                          </p>
                        )}
                      </div>
                    );
                  })()}
                </div>
              )}
            </Card>
          )}

          {/* Sender information */}
          <Card className={`${cardStyle} p-6 sm:p-8`}>
            <h2 className={sectionTitle}>Sender Information</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Input
                label="Sender Name"
                id="s-name"
                required
                value={form.senderName}
                onChange={set("senderName")}
                placeholder="Full name"
              />

              <Input
                label="Sender Phone"
                id="s-phone"
                type="tel"
                required
                value={form.senderPhone}
                onChange={set("senderPhone")}
                placeholder="+234 800 000 0000"
              />

              <div className="sm:col-span-2">
                <Input
                  label="Sender Email"
                  id="s-email"
                  type="email"
                  required
                  value={form.senderEmail}
                  onChange={set("senderEmail")}
                  placeholder="sender@company.com"
                />
              </div>
            </div>
          </Card>

          {/* Receiver information */}
          <Card className={`${cardStyle} p-6 sm:p-8`}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
              <h2 className={sectionTitle}>Receiver Information</h2>

              {role === "admin" && selectedCustomerId && (
                <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                  Customer selected
                </span>
              )}
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="Receiver Name"
                id="r-name"
                required
                value={form.receiverName}
                onChange={set("receiverName")}
                placeholder="Full name"
              />

              <Input
                label="Receiver Phone"
                id="r-phone"
                type="tel"
                required
                value={form.receiverPhone}
                onChange={set("receiverPhone")}
                placeholder="+234 800 000 0000"
              />

              <div className="sm:col-span-2">
                <Input
                  label="Receiver Email"
                  id="r-email"
                  type="email"
                  required
                  value={form.receiverEmail}
                  onChange={set("receiverEmail")}
                  placeholder="receiver@company.com"
                />
              </div>
            </div>
          </Card>

          {/* Shipment details */}
          <Card className={`${cardStyle} p-6 sm:p-8`}>
            <h2 className={sectionTitle}>Shipment Details</h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <div>
                <label htmlFor="f-origin" className={fieldLabel}>
                  Origin
                </label>

                <select
                  id="f-origin"
                  required
                  value={form.origin}
                  onChange={set("origin")}
                  className={selectStyle}>
                  <option value="">Select origin</option>

                  {LOCATIONS.map((location) => (
                    <option key={location} value={location}>
                      {location}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="f-dest" className={fieldLabel}>
                  Destination
                </label>

                <select
                  id="f-dest"
                  required
                  value={form.destination}
                  onChange={set("destination")}
                  className={selectStyle}>
                  <option value="">Select destination</option>

                  {LOCATIONS.filter((location) => location !== form.origin).map(
                    (location) => (
                      <option key={location} value={location}>
                        {location}
                      </option>
                    ),
                  )}
                </select>
              </div>
            </div>

            {/* Shipping method */}
            <div className="mt-7">
              <label className={fieldLabel}>Shipping Method</label>

              <div className="grid gap-4 sm:grid-cols-2">
                {(
                  [
                    {
                      key: "AIR",
                      icon: Plane,
                      label: "Air Freight",
                      note: "3–5 business days",
                    },
                    {
                      key: "SEA",
                      icon: Ship,
                      label: "Sea Freight",
                      note: "18–28 business days",
                    },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setMethod(item.key)}
                    className={`flex items-center gap-4 rounded-xl border p-4 text-left transition-all duration-200 ${
                      method === item.key
                        ? "border-sky-400 bg-sky-500/10 ring-2 ring-sky-500/20"
                        : "border-slate-700 bg-slate-800 hover:border-slate-500 hover:bg-slate-800/80"
                    }`}>
                    <span
                      className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                        method === item.key
                          ? "bg-sky-400 text-slate-950"
                          : "bg-slate-700 text-slate-300"
                      }`}>
                      <item.icon className="h-5 w-5" />
                    </span>

                    <span>
                      <span className="block text-sm font-bold text-white">
                        {item.label}
                      </span>

                      <span className="mt-1 block text-xs text-slate-400">
                        {item.note}
                      </span>
                    </span>

                    {method === item.key && (
                      <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-sky-300" />
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Package items */}
            <div className="mt-8 border-t border-slate-700 pt-7">
              <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">
                    Package Items
                  </h3>

                  <p className="mt-1 text-sm text-slate-400">
                    Add each item included in your shipment.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={addPackageItem}
                  className="inline-flex items-center gap-2 rounded-xl bg-sky-500 px-4 py-2.5 text-sm font-bold text-slate-950 transition hover:bg-sky-400">
                  <Plus className="h-4 w-4" />
                  Add Item
                </button>
              </div>

              <div className="space-y-4">
                {packageItems.map((item, index) => (
                  <div
                    key={item.id}
                    className="rounded-xl border border-slate-700 bg-slate-800/70 p-4">
                    <div className="mb-4 flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-500/10 text-sky-300">
                          <Package className="h-4 w-4" />
                        </span>

                        <span className="text-sm font-bold text-white">
                          Item {index + 1}
                        </span>
                      </div>

                      {packageItems.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePackageItem(item.id)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-xs font-semibold text-red-300 transition hover:bg-red-500/10 hover:text-red-200">
                          <Trash2 className="h-3.5 w-3.5" />
                          Remove
                        </button>
                      )}
                    </div>

                    <div className="grid gap-4 sm:grid-cols-[1fr_120px]">
                      <Input
                        label="Item Description"
                        id={`item-description-${item.id}`}
                        required
                        value={item.description}
                        onChange={(event) =>
                          updatePackageItem(
                            item.id,
                            "description",
                            event.target.value,
                          )
                        }
                        placeholder="e.g. Laptop, Shoes, Clothes"
                      />

                      <Input
                        label="Quantity"
                        id={`item-quantity-${item.id}`}
                        type="number"
                        min="1"
                        step="1"
                        required
                        value={item.quantity}
                        onChange={(event) =>
                          updatePackageItem(
                            item.id,
                            "quantity",
                            event.target.value,
                          )
                        }
                        placeholder="1"
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Package dimensions */}
            <div className="mt-8 border-t border-slate-700 pt-7">
              <h3 className="mb-5 text-base font-bold text-white">
                Package Dimensions
              </h3>

              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                <Input
                  label="Weight (kg)"
                  id="f-weight"
                  type="number"
                  min="0.1"
                  step="0.1"
                  required
                  value={form.weight}
                  onChange={set("weight")}
                  placeholder="0"
                />

                <Input
                  label="Length (cm)"
                  id="f-len"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.length}
                  onChange={set("length")}
                  placeholder="0"
                />

                <Input
                  label="Width (cm)"
                  id="f-wid"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.width}
                  onChange={set("width")}
                  placeholder="0"
                />

                <Input
                  label="Height (cm)"
                  id="f-hei"
                  type="number"
                  min="0"
                  step="0.1"
                  value={form.height}
                  onChange={set("height")}
                  placeholder="0"
                />
              </div>
            </div>

            {/* Special instructions */}
            <div className="mt-7">
              <Textarea
                label="Special Instructions"
                id="f-instr"
                value={form.specialInstructions}
                onChange={set("specialInstructions")}
                placeholder="Fragile, temperature sensitive, delivery notes..."
              />
            </div>
          </Card>
        </div>

        {/* Shipping summary sidebar */}
        <div className="xl:col-span-1">
          <div className="space-y-6 xl:sticky xl:top-24">
            <Card className={`${cardStyle} p-6`}>
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-500/10 text-sky-300">
                  <PackagePlus className="h-5 w-5" />
                </span>

                <h2 className="text-lg font-bold text-white">
                  Shipping Summary
                </h2>
              </div>

              <div className="mt-5 rounded-xl border border-sky-500/20 bg-sky-500/10 p-4">
                <p className="text-sm font-bold text-sky-200">
                  Fee to be confirmed
                </p>

                <p className="mt-2 text-xs leading-6 text-slate-300">
                  Your shipment will be reviewed by our operations team. An
                  administrator will assign your shipping fee after reviewing
                  your package details.
                </p>
              </div>

              <div className="mt-5 space-y-4 rounded-xl border border-slate-700 bg-slate-800/70 p-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-400">Number of item types</span>

                  <span className="font-bold text-white">
                    {packageItems.length}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-400">Total item quantity</span>

                  <span className="font-bold text-white">
                    {packageItems.reduce(
                      (total, item) => total + (Number(item.quantity) || 0),
                      0,
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-slate-400">Shipment method</span>

                  <span className="font-bold capitalize text-sky-300">
                    {method}
                  </span>
                </div>
              </div>

              {error && (
                <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm leading-5 text-red-300">
                  {error}
                </p>
              )}

              <Button
                type="submit"
                variant="gold"
                size="lg"
                disabled={
                  submitting ||
                  (role === "admin" &&
                    (loadingCustomers || customers.length === 0))
                }
                className="mt-6 w-full">
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating Package...
                  </>
                ) : (
                  <>
                    <PackagePlus className="h-4 w-4" />
                    Create Package
                  </>
                )}
              </Button>
            </Card>

            <Card className={`${cardStyle} p-6`}>
              <h3 className="text-sm font-bold text-white">
                What happens next?
              </h3>

              <ol className="mt-4 list-decimal space-y-3 pl-4 text-xs leading-6 text-slate-400 marker:font-bold marker:text-sky-300">
                <li>
                  The shipment request is submitted to our operations team.
                </li>
                <li>
                  An administrator reviews the package and assigns the fee.
                </li>
                <li>
                  The assigned customer can view the shipment and tracking
                  updates from their dashboard.
                </li>
              </ol>
            </Card>
          </div>
        </div>
      </form>
    </div>
  );
}
