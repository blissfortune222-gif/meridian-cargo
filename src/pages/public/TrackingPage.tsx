import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { useSearchParams } from "react-router-dom";
import {
  PackageSearch,
  MapPin,
  CheckCircle2,
  Clock,
  AlertCircle,
  Loader2,
  Plane,
  Ship,
} from "lucide-react";

import Card from "@/components/Card";
import Button from "@/components/Button";
import StatusBadge from "@/components/StatusBadge";
import { formatDate, formatDateTime } from "@/utils/format";
import type { CargoPackage } from "@/types";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

const TRACK_PACKAGE_QUERY = `
  query TrackPackage($trackingNumber: String!) {
    trackPackage(trackingNumber: $trackingNumber) {
      id
      trackingNumber
      senderName
      receiverName
      origin
      destination
      method
      status
      weight
      estimatedCost
      estimatedDelivery
      createdAt
      events {
        description
        location
        date
      }
    }
  }
`;

type TrackingResponse = {
  data?: {
    trackPackage: CargoPackage | null;
  };
  errors?: Array<{
    message: string;
  }>;
};

export default function TrackingPage() {
  const [searchParams] = useSearchParams();

  const initialQuery = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQuery);
  const [result, setResult] = useState<CargoPackage | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const runSearch = async (value: string) => {
    const trackingNumber = value.trim().toUpperCase();

    if (!trackingNumber) {
      setResult(null);
      setError("");
      setSearched(false);
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setSearched(true);

    try {
      const response = await fetch(GRAPHQL_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: TRACK_PACKAGE_QUERY,
          variables: {
            trackingNumber,
          },
        }),
      });

      const data: TrackingResponse = await response.json();

      if (!response.ok) {
        throw new Error("Unable to contact the tracking service.");
      }

      if (data.errors?.length) {
        throw new Error(data.errors[0].message);
      }

      const shipment = data.data?.trackPackage ?? null;

      setResult(shipment);

      if (!shipment) {
        setError("No shipment was found with that tracking number.");
      }
    } catch (err) {
      console.error("[Tracking Page] Tracking request failed:", err);

      setResult(null);
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while tracking your shipment.",
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialQuery.trim()) {
      setQuery(initialQuery);
      void runSearch(initialQuery);
    }
    // Run when the URL tracking number changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuery]);

  const handleSearch = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    void runSearch(query);
  };

  const events = result?.events ?? [];

  const isAirFreight = String(result?.method ?? "").toUpperCase() === "AIR";

  return (
    <div className="min-h-screen bg-slate-50">
      {/* HERO */}
      <section className="bg-[#0B1728] px-4 py-16 sm:py-20">
        <div className="container-app mx-auto text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-400/20 bg-amber-400/10">
            <PackageSearch className="h-7 w-7 text-amber-400" />
          </div>

          <h1 className="mt-5 font-display text-3xl font-semibold text-white sm:text-4xl">
            Track Your Shipment
          </h1>

          <p className="mx-auto mt-3 max-w-xl text-sm leading-6 text-slate-300 sm:text-base">
            Enter your Meridian Cargo tracking number to view your shipment
            status, delivery estimate and tracking milestones.
          </p>

          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-2xl flex-col gap-3 sm:flex-row">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Enter your tracking number"
              className="min-h-12 w-full flex-1 rounded-lg border border-white/15 bg-white px-4 py-3 text-sm font-medium text-slate-900 outline-none placeholder:text-slate-500 focus:border-amber-400 focus:ring-2 focus:ring-amber-400/20"
            />

            <Button
              type="submit"
              variant="gold"
              size="lg"
              disabled={loading || !query.trim()}
              className="shrink-0">
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                <>
                  <PackageSearch className="h-4 w-4" />
                  Track Shipment
                </>
              )}
            </Button>
          </form>

          <p className="mt-4 text-xs text-slate-400">
            Your tracking number can be found in your shipment confirmation.
          </p>
        </div>
      </section>

      {/* RESULTS */}
      <section className="container-app mx-auto px-4 py-12 sm:py-16">
        {/* LOADING */}
        {loading && (
          <Card className="mx-auto max-w-xl p-10 text-center">
            <Loader2 className="mx-auto h-9 w-9 animate-spin text-amber-600" />

            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              Searching for your shipment
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Please wait while we retrieve your tracking information.
            </p>
          </Card>
        )}

        {/* ERROR / NOT FOUND */}
        {!loading && error && (
          <Card className="mx-auto max-w-xl border border-red-200 bg-white p-8 text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50">
              <AlertCircle className="h-6 w-6 text-red-600" />
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-900">
              {result ? "Tracking error" : "Shipment not found"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-600">{error}</p>

            <p className="mt-3 text-xs text-slate-500">
              Check your tracking number and try again.
            </p>
          </Card>
        )}

        {/* SHIPMENT DETAILS */}
        {!loading && result && (
          <div className="mx-auto max-w-4xl space-y-6">
            <Card className="border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
                <div className="min-w-0">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Tracking Number
                  </p>

                  <p className="mt-2 break-all font-mono text-xl font-bold text-slate-900 sm:text-2xl">
                    {result.trackingNumber}
                  </p>

                  <p className="mt-3 text-sm font-medium text-slate-600">
                    {result.origin}
                    <span className="mx-2 text-amber-600">→</span>
                    {result.destination}
                  </p>
                </div>

                <div className="flex flex-col items-start gap-2 sm:items-end">
                  <StatusBadge status={result.status} />

                  <p className="flex items-center gap-2 text-sm text-slate-600">
                    <Clock className="h-4 w-4 text-amber-600" />
                    Estimated delivery:{" "}
                    <span className="font-semibold text-slate-900">
                      {result.estimatedDelivery
                        ? formatDate(result.estimatedDelivery)
                        : "Not available"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="mt-7 grid gap-5 border-t border-slate-200 pt-6 sm:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Shipping Method
                  </p>

                  <div className="mt-2 flex items-center gap-2 font-semibold text-slate-900">
                    {isAirFreight ? (
                      <Plane className="h-4 w-4 text-amber-600" />
                    ) : (
                      <Ship className="h-4 w-4 text-amber-600" />
                    )}

                    {isAirFreight ? "Air Freight" : "Sea Freight"}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Shipment Weight
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {result.weight ?? "—"} kg
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Last Update
                  </p>

                  <p className="mt-2 font-semibold text-slate-900">
                    {events.length > 0
                      ? formatDateTime(events[events.length - 1].date)
                      : "Awaiting first scan"}
                  </p>
                </div>
              </div>
            </Card>

            {/* ROUTE */}
            <Card className="border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <h2 className="text-lg font-semibold text-slate-900">
                Shipment Route
              </h2>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50">
                    <MapPin className="h-4 w-4 text-emerald-600" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Origin
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {result.origin}
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-50">
                    <MapPin className="h-4 w-4 text-amber-600" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Destination
                    </p>

                    <p className="mt-1 font-semibold text-slate-900">
                      {result.destination}
                    </p>
                  </div>
                </div>
              </div>
            </Card>

            {/* MILESTONES */}
            <Card className="border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">
                  Shipment Milestones
                </h2>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {events.length} updates
                </span>
              </div>

              {events.length === 0 ? (
                <div className="mt-6 rounded-lg bg-slate-50 p-6 text-center">
                  <Clock className="mx-auto h-7 w-7 text-slate-400" />

                  <p className="mt-3 text-sm font-medium text-slate-700">
                    No tracking updates yet
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Shipment milestones will appear here when tracking events
                    are recorded by the administration.
                  </p>
                </div>
              ) : (
                <ol className="mt-7">
                  {[...events].reverse().map((event, index, array) => (
                    <li
                      key={`${event.date}-${index}`}
                      className="relative flex gap-4 pb-8 last:pb-0">
                      {index !== array.length - 1 && (
                        <span className="absolute left-[11px] top-7 h-full w-px bg-slate-200" />
                      )}

                      <span className="relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 ring-1 ring-emerald-200">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      </span>

                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-slate-900">
                          {event.description}
                        </p>

                        <p className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-600" />

                          {event.location}

                          <span className="text-slate-300">·</span>

                          <Clock className="h-3.5 w-3.5 shrink-0" />

                          {formatDateTime(event.date)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ol>
              )}
            </Card>

            <p className="text-center text-xs text-slate-500">
              Tracking information is provided by Meridian Cargo.
            </p>
          </div>
        )}

        {/* INITIAL STATE */}
        {!loading && !searched && (
          <div className="mx-auto grid max-w-4xl gap-5 sm:grid-cols-3">
            {[
              {
                icon: PackageSearch,
                title: "Enter your tracking number",
                description:
                  "Use the unique tracking number provided when your shipment was created.",
              },
              {
                icon: MapPin,
                title: "View shipment milestones",
                description:
                  "Follow recorded shipment updates from collection to final delivery.",
              },
              {
                icon: Clock,
                title: "Check delivery estimates",
                description:
                  "View the estimated delivery date and your shipment's current status.",
              },
            ].map((item) => (
              <Card
                key={item.title}
                className="border border-slate-200 bg-white p-7 text-center shadow-sm">
                <item.icon className="mx-auto h-8 w-8 text-amber-600" />

                <h3 className="mt-4 font-semibold text-slate-900">
                  {item.title}
                </h3>

                <p className="mt-2 text-sm leading-6 text-slate-600">
                  {item.description}
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
