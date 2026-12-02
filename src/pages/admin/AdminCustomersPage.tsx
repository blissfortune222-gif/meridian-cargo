import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Mail,
  Phone,
  MapPin,
  Building2,
  Package,
  Users,
  UserRound,
  RefreshCw,
  X,
  ArrowUpRight,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import StatusBadge from "@/components/StatusBadge";
import Button from "@/components/Button";

import { usePackages } from "@/contexts/PackageContext";
import { formatCurrency, formatDate } from "@/utils/format";

interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  country: string;
  company?: string;
  createdAt?: string;
}

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

const CUSTOMERS_QUERY = `


query GetCustomers {
  customers(page: 1, limit: 100) {
    items {
  
      name
      email
      phone
     
    }
   
  }
}

`;

export default function AdminCustomersPage() {
  const { packages } = usePackages();

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Customer | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load real customers from the backend

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          query: CUSTOMERS_QUERY,
        }),
      });

      const responseText = await response.text();

      let result;

      try {
        result = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Server returned an invalid response. HTTP ${response.status}`,
        );
      }

      if (!response.ok) {
        throw new Error(
          result.errors?.[0]?.message ||
            `Server error: HTTP ${response.status}`,
        );
      }

      if (result.errors?.length) {
        throw new Error(result.errors[0].message);
      }

      if (!Array.isArray(result.data?.customers)) {
        throw new Error(
          "Customers query is missing or returned an invalid result.",
        );
      }

      setCustomers(
        result.data.customers.map((customer: any) => ({
          id: String(customer.id ?? customer._id ?? ""),
          name: customer.name ?? "Unnamed customer",
          email: customer.email ?? "",
          phone: customer.phone ?? "",
          country: customer.country ?? "Not provided",
          company: customer.company ?? "",
          createdAt: customer.createdAt ?? "",
        })),
      );
    } catch (err) {
      console.error("Customer loading failed:", err);

      setError(
        err instanceof Error ? err.message : "An unexpected error occurred.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  // Search customers
  const filteredCustomers = useMemo(() => {
    const search = query.trim().toLowerCase();

    if (!search) return customers;

    return customers.filter((customer) => {
      return (
        customer.name.toLowerCase().includes(search) ||
        customer.email.toLowerCase().includes(search) ||
        customer.company?.toLowerCase().includes(search) ||
        customer.country.toLowerCase().includes(search)
      );
    });
  }, [customers, query]);

  // Find shipments belonging to a customer
  const shipmentsOf = (customerId: string) => {
    return packages.filter(
      (pkg) => String(pkg.customerId) === String(customerId),
    );
  };

  const selectedShipments = selected ? shipmentsOf(selected.id) : [];

  const selectedSpend = selectedShipments
    .filter((pkg) => pkg.status !== "Cancelled")
    .reduce((total, pkg) => total + Number(pkg.estimatedCost || 0), 0);

  const totalShipments = packages.length;

  const activeShipments = packages.filter(
    (pkg) => pkg.status !== "Delivered" && pkg.status !== "Cancelled",
  ).length;

  return (
    <div className="min-h-screen space-y-7">
      {/* PAGE HEADER */}
      <PageHeader
        title="Customers"
        subtitle="Manage your registered customers and view their shipment activity."
      />

      {/* SUMMARY CARDS */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">
                Registered Customers
              </p>

              <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {loading ? "—" : customers.length}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Total customer accounts
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50">
              <Users className="h-6 w-6 text-amber-600" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">
                Total Shipments
              </p>

              <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {totalShipments}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Across all customers
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
              <Package className="h-6 w-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">
                Active Shipments
              </p>

              <h3 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                {activeShipments}
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Currently being processed
              </p>
            </div>

            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-50">
              <ArrowUpRight className="h-6 w-6 text-emerald-600" />
            </div>
          </div>
        </div>
      </div>

      {/* CUSTOMER DIRECTORY */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-4 border-b border-slate-200 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Customer Directory
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              View customer information and shipment records.
            </p>
          </div>

          <button
            onClick={fetchCustomers}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
            <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>

        {/* SEARCH */}
        <div className="border-b border-slate-100 bg-slate-50/70 p-5">
          <div className="relative max-w-xl">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by customer name, email, company or country..."
              className="w-full rounded-xl border border-slate-300 bg-white py-3 pl-10 pr-4 text-sm font-medium text-slate-900 outline-none transition placeholder:font-normal placeholder:text-slate-400 focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
            />
          </div>

          <p className="mt-3 text-xs text-slate-500">
            Showing {filteredCustomers.length} of {customers.length} customers
          </p>
        </div>

        {/* LOADING */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20">
            <div className="h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-amber-500" />

            <p className="mt-4 text-sm font-medium text-slate-600">
              Loading customers...
            </p>
          </div>
        )}

        {/* ERROR */}
        {!loading && error && (
          <div className="m-5 rounded-xl border border-red-200 bg-red-50 p-5">
            <p className="font-semibold text-red-800">
              Unable to load customers
            </p>

            <p className="mt-1 text-sm text-red-700">{error}</p>

            <button
              onClick={fetchCustomers}
              className="mt-4 rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white hover:bg-red-800">
              Try again
            </button>
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && !error && filteredCustomers.length === 0 && (
          <div className="flex flex-col items-center justify-center px-5 py-20 text-center">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100">
              <UserRound className="h-8 w-8 text-slate-400" />
            </div>

            <h3 className="mt-5 text-lg font-bold text-slate-900">
              {query ? "No customers found" : "No customers yet"}
            </h3>

            <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
              {query
                ? "Try another search term."
                : "Registered customer accounts will appear here."}
            </p>
          </div>
        )}

        {/* CUSTOMER CARDS */}
        {!loading && !error && filteredCustomers.length > 0 && (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCustomers.map((customer) => {
              const shipments = shipmentsOf(customer.id);

              return (
                <article
                  key={customer.id}
                  className="group rounded-2xl border border-slate-200 bg-white p-5 transition duration-200 hover:-translate-y-1 hover:border-amber-300 hover:shadow-lg hover:shadow-slate-200/60">
                  {/* CUSTOMER DETAILS */}
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-lg font-bold uppercase text-amber-400">
                      {customer.name.charAt(0)}
                    </div>

                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-slate-900">
                        {customer.name}
                      </h3>

                      <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500">
                        <MapPin className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{customer.country}</span>
                      </p>
                    </div>

                    <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-emerald-700">
                      Customer
                    </span>
                  </div>

                  {/* COMPANY */}
                  {customer.company && (
                    <div className="mt-5 flex items-center gap-2 text-sm text-slate-600">
                      <Building2 className="h-4 w-4 shrink-0 text-amber-600" />
                      <span className="truncate">{customer.company}</span>
                    </div>
                  )}

                  {/* EMAIL */}
                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                    <Mail className="h-4 w-4 shrink-0 text-amber-600" />
                    <span className="truncate">{customer.email}</span>
                  </div>

                  {/* PHONE */}
                  <div className="mt-3 flex items-center gap-2 text-sm text-slate-600">
                    <Phone className="h-4 w-4 shrink-0 text-amber-600" />
                    <span className="truncate">
                      {customer.phone || "Phone not provided"}
                    </span>
                  </div>

                  {/* SHIPMENT SUMMARY */}
                  <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                      <Package className="h-4 w-4 text-amber-600" />
                      <span>
                        {shipments.length} shipment
                        {shipments.length === 1 ? "" : "s"}
                      </span>
                    </div>

                    <button
                      onClick={() => setSelected(customer)}
                      className="inline-flex items-center gap-1 text-sm font-bold text-amber-700 transition hover:text-amber-800">
                      View profile
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* CUSTOMER PROFILE MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSelected(null);
            }
          }}>
          <div className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">
            {/* MODAL HEADER */}
            <div className="flex items-center justify-between border-b border-slate-200 bg-slate-900 px-6 py-5">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-400/15 text-lg font-bold uppercase text-amber-400">
                  {selected.name.charAt(0)}
                </div>

                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold text-white">
                    {selected.name}
                  </h2>

                  <p className="text-xs text-slate-300">Customer profile</p>
                </div>
              </div>

              <button
                onClick={() => setSelected(null)}
                aria-label="Close profile"
                className="rounded-lg p-2 text-slate-300 transition hover:bg-white/10 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* MODAL CONTENT */}
            <div className="overflow-y-auto p-6">
              {/* CONTACT INFORMATION */}
              <section>
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Contact information
                </h3>

                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Mail className="h-4 w-4 text-amber-600" />
                      Email address
                    </div>

                    <p className="mt-2 break-all text-sm font-semibold text-slate-900">
                      {selected.email}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Phone className="h-4 w-4 text-amber-600" />
                      Phone number
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {selected.phone || "Not provided"}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <MapPin className="h-4 w-4 text-amber-600" />
                      Country
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {selected.country}
                    </p>
                  </div>

                  <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                      <Building2 className="h-4 w-4 text-amber-600" />
                      Company
                    </div>

                    <p className="mt-2 text-sm font-semibold text-slate-900">
                      {selected.company || "No company on file"}
                    </p>
                  </div>
                </div>

                <p className="mt-4 text-xs text-slate-500">
                  Customer since{" "}
                  {selected.createdAt
                    ? formatDate(selected.createdAt)
                    : "Date unavailable"}
                </p>
              </section>

              {/* SHIPMENT STATISTICS */}
              <section className="mt-7">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                  Shipment overview
                </h3>

                <div className="mt-4 grid grid-cols-2 gap-3">
                  <div className="rounded-xl bg-slate-900 p-4">
                    <p className="text-xs font-medium text-slate-300">
                      Total shipments
                    </p>

                    <p className="mt-2 text-2xl font-bold text-white">
                      {selectedShipments.length}
                    </p>
                  </div>

                  <div className="rounded-xl bg-amber-50 p-4">
                    <p className="text-xs font-medium text-amber-800">
                      Lifetime shipment value
                    </p>

                    <p className="mt-2 text-xl font-bold text-slate-900">
                      {formatCurrency(selectedSpend)}
                    </p>
                  </div>
                </div>
              </section>

              {/* SHIPMENT HISTORY */}
              <section className="mt-7">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    Shipment history
                  </h3>

                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                    {selectedShipments.length} records
                  </span>
                </div>

                <div className="mt-4 space-y-3">
                  {selectedShipments.length === 0 && (
                    <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
                      <Package className="mx-auto h-8 w-8 text-slate-400" />

                      <p className="mt-3 text-sm font-semibold text-slate-700">
                        No shipments yet
                      </p>

                      <p className="mt-1 text-xs text-slate-500">
                        Shipments assigned to this customer will appear here.
                      </p>
                    </div>
                  )}

                  {selectedShipments.map((pkg) => (
                    <div
                      key={pkg.id}
                      className="rounded-xl border border-slate-200 bg-white p-4 transition hover:border-amber-300">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <Link
                            to={`/admin/packages/${pkg.id}`}
                            onClick={() => setSelected(null)}
                            className="font-mono text-sm font-bold text-amber-700 hover:text-amber-800 hover:underline">
                            {pkg.trackingNumber}
                          </Link>

                          <p className="mt-2 text-sm font-medium text-slate-800">
                            {pkg.origin.split(",")[0]}
                            <span className="mx-2 text-amber-600">→</span>
                            {pkg.destination.split(",")[0]}
                          </p>

                          <p className="mt-1 text-xs text-slate-500">
                            {formatCurrency(pkg.estimatedCost)}
                          </p>
                        </div>

                        <StatusBadge status={pkg.status} />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            </div>

            {/* MODAL FOOTER */}
            <div className="flex justify-end border-t border-slate-200 bg-slate-50 px-6 py-4">
              <Button variant="secondary" onClick={() => setSelected(null)}>
                Close profile
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
