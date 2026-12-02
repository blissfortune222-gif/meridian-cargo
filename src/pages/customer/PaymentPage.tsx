import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import {
  Wallet,
  AlertTriangle,
  ShieldCheck,
  ArrowLeft,
  ArrowRight,
  Package,
  MapPin,
  CalendarDays,
  Building2,
  MessageCircle,
  ClipboardList,
  CheckCircle2,
  Receipt,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";

import { usePackages } from "@/contexts/PackageContext";
import { useAuth } from "@/contexts/AuthContext";

import { formatCurrency, formatDate } from "@/utils/format";

type Step = "select" | "transfer";

function getCustomerId(customerId: unknown): string {
  if (!customerId) return "";

  if (typeof customerId === "object") {
    const customer = customerId as {
      id?: string;
      _id?: string;
    };

    return String(customer.id ?? customer._id ?? "");
  }

  return String(customerId);
}

export default function PaymentPage() {
  const { packages } = usePackages();
  const { user } = useAuth();

  const [step, setStep] = useState<Step>("select");
  const [selectedId, setSelectedId] = useState("");

  // Only show packages belonging to the logged-in customer.
  const mine = useMemo(() => {
    if (!user) return [];

    const customerId = user.id ? String(user.id) : "";
    const customerEmail = user.email?.toLowerCase() ?? "";

    return packages.filter((pkg) => {
      const packageCustomerId = getCustomerId(pkg.customerId);
      const senderEmail = String(pkg.senderEmail ?? "").toLowerCase();

      const matchesId = Boolean(customerId) && packageCustomerId === customerId;

      const matchesEmail =
        Boolean(customerEmail) && senderEmail === customerEmail;

      return (matchesId || matchesEmail) && pkg.status !== "Cancelled";
    });
  }, [packages, user]);

  const selected = mine.find((pkg) => pkg.id === selectedId);

  const handleSelectShipment = (id: string) => {
    setSelectedId(id);
    setStep("transfer");
  };

  const backToShipments = () => {
    setStep("select");
  };

  return (
    <div className="min-w-0 space-y-7 text-[#091526] sm:space-y-8">
      <PageHeader
        title="Payment"
        subtitle="Review your shipment charges and follow the instructions to pay by bank transfer."
      />

      {/* Card Payment Warning */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4">
        <AlertTriangle className="mt-0.5 h-6 w-6 shrink-0 text-amber-700" />

        <div>
          <h3 className="text-sm font-extrabold text-[#102442]">
            Credit and Debit Card Payments Unavailable
          </h3>

          <p className="mt-1 text-sm leading-relaxed text-slate-700">
            Credit and debit card payments are temporarily unavailable. Please
            use bank transfer to settle your shipment charges.
          </p>

          <p className="mt-2 text-xs font-bold text-amber-800">
            Bank transfer is currently the only accepted payment method.
          </p>
        </div>
      </div>

      {/* Select Shipment */}
      {step === "select" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#102442]">
                Select a Shipment
              </h2>

              <p className="mt-1 text-sm text-slate-600">
                Select the package you want to make payment for.
              </p>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2">
              <Wallet className="h-4 w-4 text-[#A77B2D]" />

              <span className="text-sm font-bold text-[#102442]">
                {mine.length} Packages
              </span>
            </div>
          </div>

          {mine.length === 0 ? (
            <Card className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm sm:p-12">
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-50">
                <Package className="h-8 w-8 text-[#A77B2D]" />
              </div>

              <h3 className="mt-5 font-display text-xl font-bold text-[#102442]">
                No Shipments Available
              </h3>

              <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-600">
                You currently have no eligible shipments for payment. Create a
                package or contact our support team for assistance.
              </p>

              <Link
                to="/dashboard/packages/new"
                className="mt-6 inline-flex items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#102442] transition hover:bg-[#D9B875]">
                <Package className="h-4 w-4" />
                Create Package
              </Link>
            </Card>
          ) : (
            <div className="space-y-4">
              {mine.map((pkg) => (
                <Card
                  key={pkg.id}
                  className="overflow-hidden rounded-2xl border border-[#243B60] bg-[#091526] p-5 text-white shadow-md transition hover:border-[#C6A15B] sm:p-6">
                  <div className="flex flex-col gap-5">
                    <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          Tracking Number
                        </p>

                        <Link
                          to={`/dashboard/packages/${pkg.id}`}
                          className="mt-1 inline-block break-all font-mono text-sm font-bold text-[#E2BD78] hover:underline">
                          {pkg.trackingNumber}
                        </Link>

                        <div className="mt-3 flex items-start gap-2">
                          <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#E2BD78]" />

                          <p className="text-sm font-semibold leading-relaxed text-white">
                            {pkg.origin?.split(",")[0] || "Not available"}

                            <span className="mx-2 text-[#E2BD78]">→</span>

                            {pkg.destination?.split(",")[0] || "Not available"}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <StatusBadge status={pkg.status} />

                        <span className="font-display text-xl font-bold text-white">
                          {formatCurrency(Number(pkg.estimatedCost) || 0)}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-white/10 pt-4 sm:grid-cols-3">
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          Shipping Method
                        </p>

                        <p className="mt-1 text-sm font-semibold text-white">
                          {String(pkg.method).toUpperCase() === "AIR"
                            ? "Air Freight"
                            : "Sea Freight"}
                        </p>
                      </div>

                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          Estimated Delivery
                        </p>

                        <p className="mt-1 flex items-center gap-1.5 text-sm font-semibold text-white">
                          <CalendarDays className="h-4 w-4 text-[#E2BD78]" />

                          {pkg.estimatedDelivery
                            ? formatDate(pkg.estimatedDelivery)
                            : "Not available"}
                        </p>
                      </div>

                      <div className="col-span-2 sm:col-span-1">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                          Amount to Pay
                        </p>

                        <p className="mt-1 text-sm font-bold text-[#E2BD78]">
                          {formatCurrency(Number(pkg.estimatedCost) || 0)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-col gap-3 border-t border-white/10 pt-4 sm:flex-row sm:items-center sm:justify-between">
                      <Link
                        to={`/dashboard/packages/${pkg.id}`}
                        className="inline-flex items-center gap-2 text-sm font-semibold text-blue-100 transition hover:text-[#E2BD78]">
                        View shipment details
                      </Link>

                      <Button
                        variant="gold"
                        onClick={() => handleSelectShipment(pkg.id)}
                        className="justify-center">
                        <Wallet className="h-4 w-4" />
                        Continue to Bank Transfer
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Bank Transfer Instructions */}
      {step === "transfer" && selected && (
        <div className="grid min-w-0 grid-cols-1 items-start gap-6 lg:grid-cols-5">
          {/* Instructions */}
          <Card className="min-w-0 overflow-hidden rounded-2xl border border-[#243B60] bg-[#091526] p-5 text-white shadow-md sm:p-7 lg:col-span-3">
            <button
              type="button"
              onClick={backToShipments}
              className="mb-6 inline-flex items-center gap-2 text-sm font-semibold text-[#E2BD78] transition hover:text-white">
              <ArrowLeft className="h-4 w-4" />
              Choose a different shipment
            </button>

            {/* Bank Account Details */}
            <div className="mt-6">
              <div className="mt-4 rounded-xl  border-emerald-400/30 bg-emerald-500/10 p-4">
                <div className="flex items-start gap-3">
                  <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#E2BD78]" />

                  <div>
                    <p className="text-sm font-bold text-white">
                      Verify Account Details First
                    </p>

                    <p className="mt-1 text-xs leading-relaxed text-blue-100">
                      Do not transfer money to an account until our support team
                      has confirmed the official account name, bank and account
                      number.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* After Transfer */}
            <div className="mt-6 rounded-xl border border-emerald-400/30 bg-emerald-500/10 p-4">
              <div className="flex items-start gap-3">
                <Receipt className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />

                <div>
                  <h3 className="text-sm font-bold text-emerald-200">
                    After Making Your Transfer
                  </h3>

                  <p className="mt-1 text-sm leading-relaxed text-blue-100">
                    Contact our support team with your tracking number and
                    transfer receipt. Our team will verify the payment and
                    update your payment status.
                  </p>
                </div>
              </div>
            </div>

            {/* Contact Support */}
            <div className="mt-7">
              <Link
                to="/dashboard/messages"
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-5 py-4 text-sm font-extrabold text-[#102442] transition hover:bg-[#D9B875]">
                <MessageCircle className="h-5 w-5" />
                Contact Support About Payment
                <ArrowRight className="h-4 w-4" />
              </Link>

              <p className="mt-3 text-center text-xs leading-relaxed text-blue-200">
                Please include your tracking number and attach your payment
                receipt when contacting support.
              </p>
            </div>
          </Card>

          {/* Order Summary */}
          <Card className="h-fit overflow-hidden rounded-2xl border border-[#243B60] bg-[#102442] p-5 text-white shadow-md sm:p-6 lg:col-span-2">
            <h2 className="font-display text-lg font-bold text-white">
              Payment Summary
            </h2>

            <p className="mt-1 text-sm text-blue-100">
              Shipment selected for bank transfer.
            </p>

            <div className="mt-5 rounded-xl border border-white/10 bg-[#172F52] p-4">
              <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                Tracking Number
              </p>

              <p className="mt-2 break-all font-mono text-sm font-bold text-[#E2BD78]">
                {selected.trackingNumber}
              </p>

              <div className="mt-4">
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <dl className="mt-5 space-y-4 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-blue-200">Service</dt>

                <dd className="text-right font-semibold text-white">
                  {String(selected.method).toUpperCase() === "AIR"
                    ? "Air Freight"
                    : "Sea Freight"}
                </dd>
              </div>

              <div className="flex justify-between gap-3">
                <dt className="text-blue-200">Weight</dt>

                <dd className="font-semibold text-white">
                  {selected.weight} kg
                </dd>
              </div>

              <div>
                <dt className="text-blue-200">Route</dt>

                <dd className="mt-2 text-right font-semibold leading-relaxed text-white">
                  {selected.origin?.split(",")[0] || "Not available"}

                  <span className="mx-1 text-[#E2BD78]">→</span>

                  {selected.destination?.split(",")[0] || "Not available"}
                </dd>
              </div>

              <div className="flex justify-between gap-3">
                <dt className="text-blue-200">Estimated Delivery</dt>

                <dd className="text-right font-semibold text-white">
                  {selected.estimatedDelivery
                    ? formatDate(selected.estimatedDelivery)
                    : "Not available"}
                </dd>
              </div>
            </dl>

            <div className="mt-6 space-y-3 border-t border-white/15 pt-5 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-blue-200">Freight & handling</span>

                <span className="font-semibold text-white">
                  {formatCurrency(Number(selected.estimatedCost) || 0)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-blue-200">Insurance</span>

                <span className="font-semibold text-emerald-300">Included</span>
              </div>

              <div className="flex justify-between gap-3 border-t border-white/15 pt-4 font-display text-lg font-bold">
                <span className="text-white">Total to Transfer</span>

                <span className="text-[#E2BD78]">
                  {formatCurrency(Number(selected.estimatedCost) || 0)}
                </span>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-white/10 bg-[#172F52] p-4">
              <div className="flex items-center gap-2">
                <ClipboardList className="h-5 w-5 text-[#E2BD78]" />

                <p className="text-sm font-bold text-white">
                  Payment Checklist
                </p>
              </div>

              <ul className="mt-3 space-y-3 text-xs text-blue-100">
                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E2BD78]" />
                  Verify the company bank account
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E2BD78]" />
                  Transfer the exact amount
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E2BD78]" />
                  Keep your transfer receipt
                </li>

                <li className="flex items-start gap-2">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-[#E2BD78]" />
                  Contact support for verification
                </li>
              </ul>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
