import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Search,
  CreditCard,
  Eye,
  RefreshCw,
  SlidersHorizontal,
  Loader2,
  CheckCircle2,
  AlertCircle,
  Clock,
  XCircle,
  RotateCcw,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Button from "@/components/Button";
import Modal from "@/components/Modal";
import Table, { type TableColumn } from "@/components/Table";
import { Select } from "@/components/FormField";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
type PaymentFilter = "all" | PaymentStatus;

interface Payment {
  id: string;
  customerId: string;
  packageId: string;
  amount: number;
  currency: string;
  status: PaymentStatus;
  paymentReference: string;
  paymentMethod?: string | null;
  paidAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

interface PaymentPage {
  items: Payment[];
  total: number;
  page: number;
  limit: number;
}

const PAYMENT_STATUSES: PaymentStatus[] = [
  "PENDING",
  "PAID",
  "FAILED",
  "REFUNDED",
];

const GET_PAYMENTS = `
  query GetPayments(
    $page: Int
    $limit: Int
    $status: PaymentStatus
  ) {
    payments(
      page: $page
      limit: $limit
      status: $status
    ) {
      items {
        id
        customerId
        packageId
        amount
        currency
        status
        paymentReference
        paymentMethod
        paidAt
        createdAt
        updatedAt
      }
      total
      page
      limit
    }
  }
`;

const UPDATE_PAYMENT = `
  mutation UpdatePayment(
    $id: ID!
    $input: UpdatePaymentInput!
  ) {
    updatePayment(id: $id, input: $input) {
      id
      customerId
      packageId
      amount
      currency
      status
      paymentReference
      paymentMethod
      paidAt
      createdAt
      updatedAt
    }
  }
`;

async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  const response = await fetch(GRAPHQL_URL, {
    method: "POST",
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  const result = await response.json();

  if (!response.ok || result.errors?.length) {
    throw new Error(result.errors?.[0]?.message || "Something went wrong.");
  }

  return result.data as T;
}

function formatMoney(amount: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(amount);
  } catch {
    return `${currency || "USD"} ${amount.toLocaleString()}`;
  }
}

function formatDate(date?: string | null) {
  if (!date) return "—";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "—";

  return parsed.toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function getStatusStyle(status: PaymentStatus) {
  switch (status) {
    case "PAID":
      return "border-emerald-500/20 bg-emerald-500/10 text-emerald-400";

    case "PENDING":
      return "border-amber-500/20 bg-amber-500/10 text-amber-400";

    case "FAILED":
      return "border-red-500/20 bg-red-500/10 text-red-400";

    case "REFUNDED":
      return "border-purple-500/20 bg-purple-500/10 text-purple-400";

    default:
      return "border-slate-500/20 bg-slate-500/10 text-slate-400";
  }
}

function getStatusIcon(status: PaymentStatus) {
  switch (status) {
    case "PAID":
      return <CheckCircle2 className="h-3.5 w-3.5" />;

    case "PENDING":
      return <Clock className="h-3.5 w-3.5" />;

    case "FAILED":
      return <XCircle className="h-3.5 w-3.5" />;

    case "REFUNDED":
      return <RotateCcw className="h-3.5 w-3.5" />;

    default:
      return null;
  }
}

function PaymentStatusBadge({ status }: { status: PaymentStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1 text-xs font-semibold ${getStatusStyle(
        status,
      )}`}>
      {getStatusIcon(status)}
      {status}
    </span>
  );
}

export default function AdminManagePaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [total, setTotal] = useState(0);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<PaymentFilter>("all");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  const [nextStatus, setNextStatus] = useState<PaymentStatus>("PENDING");

  const [updating, setUpdating] = useState(false);
  const [updateError, setUpdateError] = useState("");

  const fetchPayments = useCallback(
    async (isRefresh = false) => {
      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        setError("");

        const data = await graphqlRequest<{
          payments: PaymentPage;
        }>(GET_PAYMENTS, {
          page: 1,
          limit: 100,
          ...(statusFilter !== "all" ? { status: statusFilter } : {}),
        });

        setPayments(data.payments.items);
        setTotal(data.payments.total);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load payment records.",
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [statusFilter],
  );

  useEffect(() => {
    void fetchPayments();
  }, [fetchPayments]);

  const filtered = useMemo(() => {
    const search = query.trim().toLowerCase();

    return payments.filter((payment) => {
      return (
        !search ||
        payment.paymentReference?.toLowerCase().includes(search) ||
        payment.customerId?.toLowerCase().includes(search) ||
        payment.packageId?.toLowerCase().includes(search) ||
        payment.paymentMethod?.toLowerCase().includes(search)
      );
    });
  }, [payments, query]);

  const statistics = useMemo(() => {
    return {
      total: payments.filter((p) => p.status !== "REFUNDED").length,
      paid: payments.filter((p) => p.status === "PAID").length,
      pending: payments.filter((p) => p.status === "PENDING").length,
      failed: payments.filter((p) => p.status === "FAILED").length,
      refunded: payments.filter((p) => p.status === "REFUNDED").length,
    };
  }, [payments]);

  const openPayment = (payment: Payment) => {
    setSelectedPayment(payment);
    setNextStatus(payment.status);
    setUpdateError("");
  };

  const closeModal = () => {
    if (updating) return;

    setSelectedPayment(null);
    setUpdateError("");
  };

  const handleUpdateStatus = async () => {
    if (!selectedPayment || updating) return;

    try {
      setUpdating(true);
      setUpdateError("");

      await graphqlRequest<{
        updatePayment: Payment;
      }>(UPDATE_PAYMENT, {
        id: selectedPayment.id,
        input: {
          status: nextStatus,
        },
      });

      await fetchPayments(true);

      setSelectedPayment(null);
    } catch (err) {
      setUpdateError(
        err instanceof Error ? err.message : "Unable to update payment.",
      );
    } finally {
      setUpdating(false);
    }
  };

  const columns: TableColumn<Payment>[] = [
    {
      key: "reference",
      header: "Payment Reference",
      render: (payment) => (
        <div className="min-w-[150px]">
          <p className="font-mono text-xs font-bold tracking-wide text-[#E5C47D]">
            {payment.paymentReference}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            ID: {payment.id.slice(-8)}
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer ID",
      render: (payment) => (
        <span className="font-mono text-xs text-slate-300">
          {payment.customerId || "—"}
        </span>
      ),
    },
    {
      key: "package",
      header: "Package ID",
      render: (payment) => (
        <span className="font-mono text-xs text-slate-300">
          {payment.packageId || "—"}
        </span>
      ),
    },
    {
      key: "amount",
      header: "Amount",
      render: (payment) => (
        <span className="whitespace-nowrap text-sm font-bold tabular-nums text-white">
          {formatMoney(payment.amount, payment.currency)}
        </span>
      ),
    },
    {
      key: "method",
      header: "Payment Method",
      render: (payment) => (
        <span className="text-sm text-slate-300">
          {payment.paymentMethod || "Not specified"}
        </span>
      ),
    },
    {
      key: "date",
      header: "Date",
      render: (payment) => (
        <span className="whitespace-nowrap text-sm text-slate-400">
          {formatDate(payment.createdAt)}
        </span>
      ),
    },
    {
      key: "status",
      header: "Status",
      render: (payment) => <PaymentStatusBadge status={payment.status} />,
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right",
      render: (payment) => (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => openPayment(payment)}
            title="View payment details"
            className="rounded-lg p-2 text-slate-300 transition hover:bg-slate-700 hover:text-[#E5C47D]">
            <Eye className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="min-h-full space-y-6 pb-10 font-sans antialiased">
      <PageHeader
        title="Manage Payments"
        subtitle={`${filtered.length} payments shown out of ${total} records`}
        actions={
          <Button
            type="button"
            variant="gold"
            onClick={() => fetchPayments(true)}
            disabled={refreshing}>
            {refreshing ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )}
            Refresh Payments
          </Button>
        }
      />

      {/* STATISTICS */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-white/[0.07] bg-[#17263B] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Total Payments
              </p>
              <h3 className="mt-3 text-2xl font-bold text-white">
                {statistics.total}
              </h3>
            </div>
            <div className="rounded-xl bg-[#C6A15B]/10 p-3">
              <CreditCard className="h-5 w-5 text-[#E5C47D]" />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#17263B] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Successful
              </p>
              <h3 className="mt-3 text-2xl font-bold text-emerald-400">
                {statistics.paid}
              </h3>
            </div>
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#17263B] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Pending
              </p>
              <h3 className="mt-3 text-2xl font-bold text-amber-400">
                {statistics.pending}
              </h3>
            </div>
            <Clock className="h-6 w-6 text-amber-400" />
          </div>
        </div>

        <div className="rounded-2xl border border-white/[0.07] bg-[#17263B] p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Failed
              </p>
              <h3 className="mt-3 text-2xl font-bold text-red-400">
                {statistics.failed}
              </h3>
            </div>
            <XCircle className="h-6 w-6 text-red-400" />
          </div>
        </div>
      </div>

      {/* SEARCH AND FILTERS */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
        <div className="min-w-0 flex-1">
          <label
            htmlFor="payment-search"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Search Payments
          </label>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

            <input
              id="payment-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search reference, customer ID or package ID..."
              className="w-full rounded-xl border border-white/10 bg-[#101B2D] py-3 pl-10 pr-4 text-sm font-medium text-white outline-none transition placeholder:text-slate-400 focus:border-[#C6A15B] focus:ring-2 focus:ring-[#C6A15B]/10"
            />
          </div>
        </div>

        <div className="w-full sm:w-auto">
          <label
            htmlFor="payment-status-filter"
            className="mb-2 block text-xs font-bold uppercase tracking-wider text-slate-400">
            Payment Status
          </label>

          <Select
            id="payment-status-filter"
            value={statusFilter}
            onChange={(event) =>
              setStatusFilter(event.target.value as PaymentFilter)
            }
            className="!w-full !rounded-xl !border-white/10 !bg-[#101B2D] !py-3 !text-sm !font-semibold !text-white sm:!min-w-[180px]">
            <option value="all">All Payments</option>
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {/* PAYMENTS TABLE */}
      <div
        className="
          overflow-x-auto rounded-2xl
          border border-white/[0.07]
          bg-[#101B2D] shadow-xl shadow-black/10
          [&_table]:!w-full
          [&_table]:!bg-[#101B2D]
          [&_thead]:!bg-[#17263B]
          [&_th]:!border-b
          [&_th]:!border-white/[0.07]
          [&_th]:!bg-[#17263B]
          [&_th]:!px-5
          [&_th]:!py-4
          [&_th]:!text-left
          [&_th]:!text-xs
          [&_th]:!font-bold
          [&_th]:!uppercase
          [&_th]:!tracking-wider
          [&_th]:!text-slate-300
          [&_tbody]:!bg-[#101B2D]
          [&_tr]:!border-b
          [&_tr]:!border-white/[0.05]
          [&_td]:!border-white/[0.05]
          [&_td]:!px-5
          [&_td]:!py-4
          [&_td]:!text-sm
          [&_td]:!text-slate-200
          [&_tbody_tr:hover]:!bg-[#17263B]
        ">
        {loading ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-3">
            <Loader2 className="h-8 w-8 animate-spin text-[#E5C47D]" />
            <p className="text-sm text-slate-400">Loading payment records...</p>
          </div>
        ) : error ? (
          <div className="flex min-h-64 flex-col items-center justify-center gap-4 px-5 text-center">
            <AlertCircle className="h-9 w-9 text-red-400" />
            <p className="max-w-md text-sm text-red-300">{error}</p>
            <Button variant="gold" onClick={() => fetchPayments()}>
              Try Again
            </Button>
          </div>
        ) : (
          <Table
            columns={columns}
            data={filtered}
            rowKey={(payment) => payment.id}
            emptyMessage={
              <span className="flex flex-col items-center gap-3 py-8">
                <SlidersHorizontal className="h-9 w-9 text-slate-500" />
                <span className="text-sm font-bold text-white">
                  No payments found
                </span>
                <span className="text-xs text-slate-400">
                  Try changing your search or payment status filter.
                </span>
              </span>
            }
          />
        )}
      </div>

      {/* PAYMENT DETAILS MODAL */}
      <Modal
        open={selectedPayment !== null}
        onClose={closeModal}
        title="Payment Details"
        footer={
          <>
            <Button
              variant="ghost"
              onClick={closeModal}
              disabled={updating}
              className="!text-slate-600 hover:!bg-slate-100 hover:!text-slate-950">
              Cancel
            </Button>

            <Button
              variant="gold"
              onClick={handleUpdateStatus}
              disabled={
                updating ||
                !selectedPayment ||
                nextStatus === selectedPayment.status
              }>
              {updating ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Updating...
                </span>
              ) : (
                "Save Payment Status"
              )}
            </Button>
          </>
        }>
        {selectedPayment && (
          <div className="space-y-5">
            <div className="rounded-xl border border-white/10 bg-[#101B2D] p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Payment Reference
              </p>

              <p className="mt-2 break-all font-mono text-sm font-bold text-[#E5C47D]">
                {selectedPayment.paymentReference}
              </p>

              <div className="mt-4 flex items-center justify-between gap-3">
                <span className="text-sm text-slate-400">Payment Amount</span>

                <span className="text-lg font-bold text-white">
                  {formatMoney(
                    selectedPayment.amount,
                    selectedPayment.currency,
                  )}
                </span>
              </div>

              <div className="mt-4">
                <PaymentStatusBadge status={selectedPayment.status} />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Customer ID
                </p>
                <p className="mt-2 break-all text-sm text-white">
                  {selectedPayment.customerId}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Package ID
                </p>
                <p className="mt-2 break-all text-sm text-white">
                  {selectedPayment.packageId}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Payment Method
                </p>
                <p className="mt-2 text-sm text-white">
                  {selectedPayment.paymentMethod || "Not specified"}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Created Date
                </p>
                <p className="mt-2 text-sm text-white">
                  {formatDate(selectedPayment.createdAt)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Paid Date
                </p>
                <p className="mt-2 text-sm text-white">
                  {formatDate(selectedPayment.paidAt)}
                </p>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Last Updated
                </p>
                <p className="mt-2 text-sm text-white">
                  {formatDate(selectedPayment.updatedAt)}
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-5">
              <Select
                id="payment-next-status"
                label="Update Payment Status"
                value={nextStatus}
                onChange={(event) =>
                  setNextStatus(event.target.value as PaymentStatus)
                }
                className="!rounded-xl !border-white/10 !bg-[#101B2D] !text-white">
                {PAYMENT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>

              {updateError && (
                <p className="mt-3 flex items-center gap-2 text-sm text-red-400">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {updateError}
                </p>
              )}

              <p className="mt-3 text-xs leading-5 text-slate-400">
                Only mark a payment as PAID after confirming that the payment
                was actually received. Changing this status updates the payment
                record in Meridian Cargo.
              </p>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
