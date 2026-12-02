import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Package,
  Users,
  MessageSquare,
  CreditCard,
  TrendingUp,
  ArrowUpRight,
  Settings,
  Plus,
  X,
  Search,
  Plane,
  Ship,
  Truck,
  Clock,
  ChevronRight,
  Eye,
  Edit3,
  CheckCircle2,
  AlertCircle,
  Save,
  FileText,
  MapPin,
  UserPlus,
  Wallet,
  CalendarDays,
} from "lucide-react";

import Card from "@/components/Card";
import Button from "@/components/Button";
import { usePackages } from "@/contexts/PackageContext";
import type { PackageStatus } from "@/types";
import AdminPackageFormPage from "@/pages/admin/AdminPackageFormPage";
type ActionKey =
  | "create"
  | "packages"
  | "customers"
  | "messages"
  | "payments"
  | "settings";

type ModalProps = {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
};

const ADMIN_PATH = "/dashboard/packages";

const PACKAGE_STATUSES: PackageStatus[] = [
  "Pending",
  "Confirmed",
  "Processing",
  "In Transit",
  "Arrived",
  "Delivered",
  "Cancelled",
];

const quickActions = [
  {
    key: "create" as ActionKey,
    title: "Create Package",
    description: "Register a new shipment",
    icon: Plus,
  },
  {
    key: "packages" as ActionKey,
    title: "Manage Packages",
    description: "View and update shipments",
    icon: Package,
  },
  {
    key: "customers" as ActionKey,
    title: "Manage Customers",
    description: "View registered customers",
    icon: Users,
  },
  {
    key: "messages" as ActionKey,
    title: "Customer Messages",
    description: "Respond to customer inquiries",
    icon: MessageSquare,
  },
  {
    key: "payments" as ActionKey,
    title: "Payments",
    description: "Review payment records",
    icon: CreditCard,
  },
  {
    key: "settings" as ActionKey,
    title: "Settings",
    description: "Manage administration settings",
    icon: Settings,
  },
];

const statusColors: Record<string, string> = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-800",
  Processing: "bg-indigo-100 text-indigo-800",
  "In Transit": "bg-emerald-100 text-emerald-800",
  Arrived: "bg-cyan-100 text-cyan-800",
  Delivered: "bg-green-100 text-green-800",
  Cancelled: "bg-red-100 text-red-800",
};

// Reusable modal
function ActionModal({ title, subtitle, onClose, children }: ModalProps) {
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-navy-950/70 p-3 backdrop-blur-sm sm:p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}>
      <div
        role="dialog"
        aria-modal="true"
        className="my-auto flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-navy-200 bg-white shadow-2xl">
        <div className="flex shrink-0 items-start justify-between border-b border-navy-100 px-5 py-5 sm:px-7">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900 sm:text-2xl">
              {title}
            </h2>

            <p className="mt-1 text-sm font-medium text-charcoal-600">
              {subtitle}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-lg p-2 text-charcoal-500 transition hover:bg-navy-50 hover:text-navy-900">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="overflow-y-auto p-5 sm:p-7">{children}</div>
      </div>
    </div>
  );
}

function ActionButton({
  to,
  children,
}: {
  to: string;
  children: React.ReactNode;
}) {
  return (
    <Link
      to={to}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-navy-900 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-navy-800">
      {children}
    </Link>
  );
}

export default function Administration() {
  const navigate = useNavigate();

  const { packages, updatePackage } = usePackages();

  const [activeModal, setActiveModal] = useState<ActionKey | null>(null);
  const [packageSearch, setPackageSearch] = useState("");
  const [customerSearch, setCustomerSearch] = useState("");

  const [paymentStatuses, setPaymentStatuses] = useState<
    Record<string, "Paid" | "Pending">
  >(() => {
    try {
      return JSON.parse(localStorage.getItem("meridian-payment-demo") || "{}");
    } catch {
      return {};
    }
  });

  const [companyName, setCompanyName] = useState(
    () => localStorage.getItem("meridian-company-name") || "Meridian Cargo",
  );

  const [companyEmail, setCompanyEmail] = useState(
    () => localStorage.getItem("meridian-company-email") || "admin@gmail.com",
  );

  const [settingsSaved, setSettingsSaved] = useState(false);

  useEffect(() => {
    localStorage.setItem(
      "meridian-payment-demo",
      JSON.stringify(paymentStatuses),
    );
  }, [paymentStatuses]);

  // Customer list derived from existing package records.
  const customers = useMemo(() => {
    const customerMap = new Map<
      string,
      {
        id: string;
        name: string;
        email: string;
        phone: string;
        packages: number;
        active: number;
      }
    >();

    packages.forEach((pkg) => {
      const existing = customerMap.get(pkg.customerId);

      if (existing) {
        existing.packages += 1;

        if (pkg.status === "In Transit" || pkg.status === "Processing") {
          existing.active += 1;
        }
      } else {
        customerMap.set(pkg.customerId, {
          id: pkg.customerId,
          name: pkg.senderName,
          email: pkg.senderEmail,
          phone: pkg.senderPhone,
          packages: 1,
          active:
            pkg.status === "In Transit" || pkg.status === "Processing" ? 1 : 0,
        });
      }
    });

    return Array.from(customerMap.values());
  }, [packages]);

  const filteredPackages = useMemo(() => {
    const search = packageSearch.toLowerCase();

    return packages.filter(
      (pkg) =>
        pkg.trackingNumber.toLowerCase().includes(search) ||
        pkg.senderName.toLowerCase().includes(search) ||
        pkg.receiverName.toLowerCase().includes(search),
    );
  }, [packages, packageSearch]);

  const filteredCustomers = customers.filter(
    (customer) =>
      customer.name.toLowerCase().includes(customerSearch.toLowerCase()) ||
      customer.email.toLowerCase().includes(customerSearch.toLowerCase()),
  );

  const inTransit = packages.filter(
    (pkg) => pkg.status === "In Transit",
  ).length;

  const delivered = packages.filter((pkg) => pkg.status === "Delivered").length;

  const pending = packages.filter((pkg) => pkg.status === "Pending").length;

  const estimatedValue = packages.reduce(
    (total, pkg) => total + pkg.estimatedCost,
    0,
  );

  const demoPaid = packages.filter(
    (pkg) => paymentStatuses[pkg.id] === "Paid",
  ).length;

  const stats = [
    {
      label: "Total Packages",
      value: packages.length.toLocaleString(),
      icon: Package,
    },
    {
      label: "Total Customers",
      value: customers.length.toLocaleString(),
      icon: Users,
    },
    {
      label: "In Transit",
      value: inTransit.toLocaleString(),
      icon: Truck,
    },
    {
      label: "Delivered",
      value: delivered.toLocaleString(),
      icon: CheckCircle2,
    },
  ];

  const openModal = (key: ActionKey) => {
    setActiveModal(key);
  };

  const closeModal = () => {
    setActiveModal(null);
  };

  const saveSettings = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    localStorage.setItem("meridian-company-name", companyName);
    localStorage.setItem("meridian-company-email", companyEmail);

    setSettingsSaved(true);
    window.setTimeout(() => setSettingsSaved(false), 3000);
  };

  const togglePayment = (packageId: string) => {
    setPaymentStatuses((current) => ({
      ...current,
      [packageId]: current[packageId] === "Paid" ? "Pending" : "Paid",
    }));
  };

  const handlePackageStatus = (packageId: string, status: string) => {
    updatePackage(packageId, {
      status: status as PackageStatus,
    });
  };

  const modalInfo = {
    create: {
      title: "Create New Package",
      subtitle: "Register a shipment for one of your customers.",
    },
    packages: {
      title: "Manage Packages",
      subtitle: "Search, view and update customer shipments.",
    },
    customers: {
      title: "Customer Management",
      subtitle: "Review customers connected to your shipments.",
    },
    messages: {
      title: "Customer Messages",
      subtitle: "Open your central customer support inbox.",
    },
    payments: {
      title: "Payments Management",
      subtitle: "Review estimated shipment charges and demo payment records.",
    },
    settings: {
      title: "Administration Settings",
      subtitle: "Update your company information.",
    },
  };

  return (
    <div className="space-y-8">
      {/* Management Actions */}
      <section>
        <div className="mb-5">
          <h2 className="font-display text-xl font-bold text-navy-800">
            Management Centre
          </h2>

          <p className="mt-1 text-sm font-medium text-charcoal-600">
            Select a tool to open its management workspace.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;

            return (
              <button
                type="button"
                key={action.key}
                onClick={() => openModal(action.key)}
                className="group flex w-full items-center gap-4 rounded-xl border border-white/5 bg-charcoal-900 p-5 text-left transition-all hover:-translate-y-0.5 hover:border-gold-500/40 hover:bg-charcoal-800 hover:shadow-lg">
                <div className="rounded-xl border border-gold-500/10 bg-gold-500/10 p-3">
                  <Icon className="h-6 w-6 text-gold-300" />
                </div>

                <div className="min-w-0 flex-1">
                  <h3 className="text-sm font-bold text-white">
                    {action.title}
                  </h3>

                  <p className="mt-1 text-xs font-medium text-navy-200">
                    {action.description}
                  </p>
                </div>

                <ArrowUpRight className="h-5 w-5 shrink-0 text-navy-200 transition group-hover:text-gold-300" />
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Shipment Overview */}
      <Card className="border border-navy-100 p-5 sm:p-6">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-display text-xl font-bold text-navy-900">
              Recent Shipments
            </h2>

            <p className="mt-1 text-sm font-medium text-charcoal-600">
              Latest packages across your cargo operation.
            </p>
          </div>

          <button
            type="button"
            onClick={() => openModal("packages")}
            className="inline-flex items-center gap-2 text-sm font-bold text-gold-700 hover:text-gold-800">
            View all packages
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-3">
          {packages.slice(0, 5).map((pkg) => (
            <div
              key={pkg.id}
              className="flex flex-col justify-between gap-3 rounded-xl border border-navy-100 bg-navy-50/40 p-4 sm:flex-row sm:items-center">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-navy-900">
                  {pkg.trackingNumber}
                </p>

                <p className="mt-1 text-xs font-medium text-charcoal-600">
                  {pkg.origin} → {pkg.destination}
                </p>

                <p className="mt-1 text-xs font-semibold text-charcoal-500">
                  Customer: {pkg.senderName}
                </p>
              </div>

              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-bold ${
                    statusColors[pkg.status] || "bg-navy-100 text-navy-800"
                  }`}>
                  {pkg.status}
                </span>

                <Link
                  to={`${ADMIN_PATH}/packages/${pkg.id}`}
                  className="rounded-lg border border-navy-200 p-2 text-navy-700 transition hover:bg-navy-100"
                  title="View shipment">
                  <Eye className="h-4 w-4" />
                </Link>
              </div>
            </div>
          ))}

          {packages.length === 0 && (
            <p className="py-8 text-center text-sm font-medium text-charcoal-600">
              No packages have been created yet.
            </p>
          )}
        </div>
      </Card>

      {/* Action Modals */}
      {activeModal && (
        <ActionModal
          title={modalInfo[activeModal].title}
          subtitle={modalInfo[activeModal].subtitle}
          onClose={closeModal}>
          {/* CREATE PACKAGE MODAL */}
          {activeModal === "create" && (
            <div className="space-y-6">
              <div className="rounded-xl border border-gold-200 bg-gold-50 p-5">
                <div className="flex items-center gap-3">
                  <div className="rounded-lg bg-gold-100 p-3">
                    <Package className="h-6 w-6 text-gold-700" />
                  </div>

                  <div>
                    <h3 className="font-bold text-navy-900">
                      New Shipment Registration
                    </h3>

                    <p className="mt-1 text-xs font-medium text-charcoal-600">
                      Create a shipment for any registered customer.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  ["01", "Select customer", "Choose an existing customer."],
                  ["02", "Sender and receiver", "Enter contact information."],
                  [
                    "03",
                    "Shipping details",
                    "Set origin, destination and method.",
                  ],
                  [
                    "04",
                    "Package dimensions",
                    "Enter weight and package size.",
                  ],
                  [
                    "05",
                    "Cost and delivery",
                    "Set charges and estimated delivery.",
                  ],
                  [
                    "06",
                    "Generate tracking",
                    "Create a unique tracking number.",
                  ],
                ].map(([number, title, description]) => (
                  <div
                    key={number}
                    className="rounded-xl border border-navy-100 p-4">
                    <span className="text-xs font-extrabold text-gold-700">
                      STEP {number}
                    </span>

                    <h4 className="mt-2 text-sm font-bold text-navy-900">
                      {title}
                    </h4>

                    <p className="mt-1 text-xs font-medium text-charcoal-600">
                      {description}
                    </p>
                  </div>
                ))}
              </div>

              <ActionButton to={`${ADMIN_PATH}/new`}>
                <Plus className="h-4 w-4" />
                Open Package Creation Form
              </ActionButton>
            </div>
          )}

          {/* MANAGE PACKAGES MODAL */}
          {activeModal === "packages" && (
            <div className="space-y-5">
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Total", value: packages.length },
                  { label: "In Transit", value: inTransit },
                  { label: "Delivered", value: delivered },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-navy-50 p-3 text-center">
                    <p className="text-xs font-bold text-charcoal-600">
                      {item.label}
                    </p>

                    <p className="mt-1 text-2xl font-extrabold text-navy-900">
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />

                <input
                  value={packageSearch}
                  onChange={(event) => setPackageSearch(event.target.value)}
                  placeholder="Search tracking number, sender or receiver..."
                  className="w-full rounded-lg border border-navy-200 bg-white py-3 pl-10 pr-4 text-sm font-medium text-navy-900 outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-3">
                {filteredPackages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="rounded-xl border border-navy-100 p-4">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-start">
                      <div>
                        <p className="text-sm font-extrabold text-navy-900">
                          {pkg.trackingNumber}
                        </p>

                        <p className="mt-1 text-xs font-semibold text-charcoal-600">
                          {pkg.senderName}
                        </p>

                        <p className="mt-1 text-xs text-charcoal-500">
                          {pkg.origin} → {pkg.destination}
                        </p>
                      </div>

                      <span
                        className={`w-fit rounded-full px-3 py-1 text-xs font-bold ${
                          statusColors[pkg.status] ||
                          "bg-navy-100 text-navy-800"
                        }`}>
                        {pkg.status}
                      </span>
                    </div>

                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`status-${pkg.id}`}
                          className="text-xs font-bold text-charcoal-600">
                          Update status
                        </label>

                        <select
                          id={`status-${pkg.id}`}
                          value={pkg.status}
                          onChange={(event) =>
                            handlePackageStatus(pkg.id, event.target.value)
                          }
                          className="min-w-0 rounded-lg border border-navy-200 bg-white px-2 py-2 text-xs font-bold text-navy-900 outline-none focus:border-gold-500">
                          {PACKAGE_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="flex gap-2">
                        <Link
                          to={`${ADMIN_PATH}/${pkg.id}`}
                          onClick={closeModal}
                          className="inline-flex items-center gap-1 rounded-lg bg-navy-900 px-3 py-2 text-xs font-bold text-white hover:bg-navy-800">
                          <Eye className="h-3.5 w-3.5" />
                          View Map
                        </Link>

                        <Link
                          to={`${ADMIN_PATH}/${pkg.id}/edit`}
                          onClick={closeModal}
                          className="inline-flex items-center gap-1 rounded-lg border border-navy-200 px-3 py-2 text-xs font-bold text-navy-800 hover:bg-navy-50">
                          <Edit3 className="h-3.5 w-3.5" />
                          Edit
                        </Link>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredPackages.length === 0 && (
                  <p className="py-8 text-center text-sm font-semibold text-charcoal-600">
                    No matching packages found.
                  </p>
                )}
              </div>
            </div>
          )}

          {/* CUSTOMERS MODAL */}
          {activeModal === "customers" && (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-navy-50 p-4">
                  <Users className="h-5 w-5 text-gold-700" />

                  <p className="mt-3 text-xs font-bold text-charcoal-600">
                    Customers Found
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-navy-900">
                    {customers.length}
                  </p>
                </div>

                <div className="rounded-xl bg-navy-50 p-4">
                  <Package className="h-5 w-5 text-gold-700" />

                  <p className="mt-3 text-xs font-bold text-charcoal-600">
                    Customer Shipments
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-navy-900">
                    {packages.length}
                  </p>
                </div>
              </div>

              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-charcoal-500" />

                <input
                  value={customerSearch}
                  onChange={(event) => setCustomerSearch(event.target.value)}
                  placeholder="Search customer name or email..."
                  className="w-full rounded-lg border border-navy-200 bg-white py-3 pl-10 pr-4 text-sm font-medium text-navy-900 outline-none focus:border-gold-500"
                />
              </div>

              <div className="space-y-3">
                {filteredCustomers.map((customer) => (
                  <div
                    key={customer.id}
                    className="flex flex-col justify-between gap-3 rounded-xl border border-navy-100 p-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-navy-900 text-sm font-bold text-gold-300">
                        {customer.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          {customer.name}
                        </p>

                        <p className="text-xs font-medium text-charcoal-600">
                          {customer.email}
                        </p>

                        <p className="mt-1 text-xs text-charcoal-500">
                          {customer.phone}
                        </p>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <div>
                        <p className="text-xs font-bold text-charcoal-500">
                          Packages
                        </p>

                        <p className="text-lg font-extrabold text-navy-900">
                          {customer.packages}
                        </p>
                      </div>

                      <div>
                        <p className="text-xs font-bold text-charcoal-500">
                          Active
                        </p>

                        <p className="text-lg font-extrabold text-emerald-700">
                          {customer.active}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}

                {filteredCustomers.length === 0 && (
                  <p className="py-8 text-center text-sm text-charcoal-600">
                    No matching customers.
                  </p>
                )}
              </div>

              <ActionButton to={`${ADMIN_PATH}/customers`}>
                <Users className="h-4 w-4" />
                Open Customer Management
              </ActionButton>
            </div>
          )}

          {/* MESSAGES MODAL */}
          {activeModal === "messages" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-5">
                <MessageSquare className="h-8 w-8 text-blue-700" />

                <h3 className="mt-3 text-lg font-bold text-navy-900">
                  Customer Support Inbox
                </h3>

                <p className="mt-2 text-sm font-medium leading-relaxed text-charcoal-700">
                  View customer conversations, reply to shipment questions and
                  follow up on delivery issues from one central inbox.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-xl bg-navy-50 p-4">
                  <MessageSquare className="h-5 w-5 text-gold-700" />

                  <p className="mt-3 text-sm font-bold text-navy-900">
                    Conversation management
                  </p>

                  <p className="mt-1 text-xs text-charcoal-600">
                    Read and respond to customer messages.
                  </p>
                </div>

                <div className="rounded-xl bg-navy-50 p-4">
                  <Clock className="h-5 w-5 text-gold-700" />

                  <p className="mt-3 text-sm font-bold text-navy-900">
                    Customer follow-ups
                  </p>

                  <p className="mt-1 text-xs text-charcoal-600">
                    Review customer questions and shipment enquiries.
                  </p>
                </div>
              </div>

              <ActionButton to={`${ADMIN_PATH}/messages`}>
                <MessageSquare className="h-4 w-4" />
                Open Customer Inbox
              </ActionButton>
            </div>
          )}

          {/* PAYMENTS MODAL */}
          {activeModal === "payments" && (
            <div className="space-y-5">
              <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                <div className="flex items-center gap-2">
                  <AlertCircle className="h-5 w-5 text-amber-700" />

                  <p className="text-sm font-bold text-amber-900">
                    Demonstration payment records
                  </p>
                </div>

                <p className="mt-2 text-xs font-medium leading-relaxed text-amber-900">
                  These amounts are estimated package costs, not verified
                  transactions. Marking a record as paid here does not process a
                  real payment.
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-navy-50 p-4">
                  <p className="text-xs font-bold text-charcoal-600">
                    Demo Paid
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-emerald-700">
                    {demoPaid}
                  </p>
                </div>

                <div className="rounded-xl bg-navy-50 p-4">
                  <p className="text-xs font-bold text-charcoal-600">
                    Awaiting Payment
                  </p>

                  <p className="mt-1 text-2xl font-extrabold text-amber-700">
                    {packages.length - demoPaid}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {packages.map((pkg) => {
                  const paid = paymentStatuses[pkg.id] === "Paid";

                  return (
                    <div
                      key={pkg.id}
                      className="flex flex-col justify-between gap-3 rounded-xl border border-navy-100 p-4 sm:flex-row sm:items-center">
                      <div>
                        <p className="text-sm font-bold text-navy-900">
                          {pkg.trackingNumber}
                        </p>

                        <p className="mt-1 text-xs text-charcoal-600">
                          {pkg.senderName}
                        </p>

                        <p className="mt-1 text-sm font-extrabold text-navy-900">
                          $
                          {pkg.estimatedCost.toLocaleString("en-US", {
                            minimumFractionDigits: 2,
                          })}
                        </p>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            paid
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}>
                          {paid ? "Paid (Demo)" : "Pending"}
                        </span>

                        <button
                          type="button"
                          onClick={() => togglePayment(pkg.id)}
                          className={`rounded-lg px-3 py-2 text-xs font-bold ${
                            paid
                              ? "border border-red-200 text-red-700 hover:bg-red-50"
                              : "bg-navy-900 text-white hover:bg-navy-800"
                          }`}>
                          {paid ? "Undo" : "Mark Paid"}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* SETTINGS MODAL */}
          {activeModal === "settings" && (
            <form onSubmit={saveSettings} className="space-y-5">
              <div className="rounded-xl bg-navy-50 p-5">
                <Settings className="h-7 w-7 text-gold-700" />

                <h3 className="mt-3 font-bold text-navy-900">
                  Company Configuration
                </h3>

                <p className="mt-1 text-xs font-medium text-charcoal-600">
                  Update the basic company information used by your
                  administration interface.
                </p>
              </div>

              <div>
                <label
                  htmlFor="company-name"
                  className="mb-2 block text-sm font-bold text-navy-900">
                  Company Name
                </label>

                <input
                  id="company-name"
                  value={companyName}
                  onChange={(event) => setCompanyName(event.target.value)}
                  required
                  className="w-full rounded-lg border border-navy-200 px-4 py-3 text-sm font-semibold text-navy-900 outline-none focus:border-gold-500"
                />
              </div>

              <div>
                <label
                  htmlFor="company-email"
                  className="mb-2 block text-sm font-bold text-navy-900">
                  Administration Email
                </label>

                <input
                  id="company-email"
                  type="email"
                  value={companyEmail}
                  onChange={(event) => setCompanyEmail(event.target.value)}
                  required
                  className="w-full rounded-lg border border-navy-200 px-4 py-3 text-sm font-semibold text-navy-900 outline-none focus:border-gold-500"
                />
              </div>

              <div className="rounded-lg border border-navy-100 p-4">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-navy-900">
                      Administrator Access
                    </p>

                    <p className="mt-1 text-xs text-charcoal-600">
                      Only your configured admin account should access
                      administration.
                    </p>
                  </div>

                  <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
                </div>
              </div>

              {settingsSaved && (
                <p className="flex items-center gap-2 text-sm font-bold text-emerald-700">
                  <CheckCircle2 className="h-4 w-4" />
                  Settings saved successfully.
                </p>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-navy-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-navy-800">
                <Save className="h-4 w-4" />
                Save Settings
              </button>
            </form>
          )}
        </ActionModal>
      )}
    </div>
  );
}
