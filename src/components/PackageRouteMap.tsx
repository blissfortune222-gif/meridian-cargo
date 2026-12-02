import { useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polyline,
  CircleMarker,
  Popup,
  useMap,
} from "react-leaflet";
import {
  Play,
  Pause,
  Clock,
  Navigation,
  Loader2,
  AlertCircle,
  MapPin,
  Package,
  CheckCircle2,
} from "lucide-react";
import "leaflet/dist/leaflet.css";

import type { CargoPackage } from "@/types";
import Card from "@/components/Card";
import { usePackages } from "@/contexts/PackageContext";

type Coordinate = [number, number];
type RouteKind = "origin" | "event" | "destination" | "checkpoint";

type RouteStop = {
  id: string;
  location: string;
  coordinates: Coordinate;
  kind: RouteKind;
  description?: string;
  date?: string;
};

type Movement = {
  traveled: Coordinate[];
  position: Coordinate | null;
  remaining: Coordinate[];
};

type RoutePackage = CargoPackage & {
  estimatedDelivery?: string | Date | null;
  routeProgress?: number | null;
  routeStatus?: "MOVING" | "STOPPED" | null;
  routeDurationMs?: number | null;
  routeStartedAt?: string | Date | null;
  routeUpdatedAt?: string | Date | null;
  stopLocation?: string | null;
  stopLatitude?: number | null;
  stopLongitude?: number | null;
};

interface PackageRouteMapProps {
  pkg: CargoPackage;
  isAdmin?: boolean;
}

const REFRESH_INTERVAL = 10_000;

const CITY_COORDINATES: Record<string, Coordinate> = {
  // Nigeria
  "port harcourt": [4.8156, 7.0498],
  lagos: [6.5244, 3.3792],
  abuja: [9.0765, 7.3986],
  kano: [12.0022, 8.592],
  enugu: [6.4584, 7.5464],
  owerri: [5.4836, 7.0333],
  "benin city": [6.335, 5.6037],
  warri: [5.5167, 5.75],
  calabar: [4.9757, 8.3417],
  uyo: [5.0377, 7.9128],
  kaduna: [10.5222, 7.4383],
  ibadan: [7.3775, 3.947],
  jos: [9.8965, 8.8583],
  maiduguri: [11.8311, 13.151],
  abakaliki: [6.3249, 8.1137],
  onitsha: [6.1667, 6.7833],
  // Africa
  accra: [5.6037, -0.187],
  nairobi: [-1.2921, 36.8219],
  johannesburg: [-26.2041, 28.0473],
  cape: [-33.9249, 18.4241],
  "cape town": [-33.9249, 18.4241],
  cairo: [30.0444, 31.2357],
  kigali: [-1.9441, 30.0619],
  addis: [8.9806, 38.7578],
  "addis ababa": [8.9806, 38.7578],
  casablanca: [33.5731, -7.5898],
  // United Kingdom
  london: [51.5072, -0.1276],
  "london heathrow": [51.47, -0.4543],
  manchester: [53.4808, -2.2426],
  birmingham: [52.4862, -1.8904],
  liverpool: [53.4084, -2.9916],
  glasgow: [55.8642, -4.2518],
  // USA and Canada
  "new york": [40.7128, -74.006],
  "new york jfk": [40.6413, -73.7781],
  houston: [29.7604, -95.3698],
  toronto: [43.6532, -79.3832],
  vancouver: [49.2827, -123.1207],
  montreal: [45.5017, -73.5673],
  miami: [25.7617, -80.1918],
  chicago: [41.8781, -87.6298],
  los: [34.0522, -118.2437],
  "los angeles": [34.0522, -118.2437],
  dallas: [32.7767, -96.797],
  // Middle East
  dubai: [25.2048, 55.2708],
  doha: [25.2854, 51.531],
  riyadh: [24.7136, 46.6753],
  abu: [24.4539, 54.3773],
  "abu dhabi": [24.4539, 54.3773],
  muscat: [23.588, 58.3829],
  // Asia
  beijing: [39.9042, 116.4074],
  shanghai: [31.2304, 121.4737],
  guangzhou: [23.1291, 113.2644],
  "hong kong": [22.3193, 114.1694],
  singapore: [1.3521, 103.8198],
  tokyo: [35.6762, 139.6503],
  mumbai: [19.076, 72.8777],
  osaka: [34.6937, 135.5023],
  delhi: [28.6139, 77.209],
  bangkok: [13.7563, 100.5018],
  seoul: [37.5665, 126.978],
  // Europe
  frankfurt: [50.0379, 8.5622],
  milan: [45.4642, 9.19],
  "genoa port": [44.4056, 8.9463],
  marseille: [43.2965, 5.3698],
  lyon: [45.764, 4.8357],
  warsaw: [52.2297, 21.0122],
  paris: [48.8566, 2.3522],
  amsterdam: [52.3676, 4.9041],
  madrid: [40.4168, -3.7038],
  rome: [41.9028, 12.4964],
  berlin: [52.52, 13.405],
  lisbon: [38.7223, -9.139],
  istanbul: [41.0082, 28.9784],
};

function normalizeLocation(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getCoordinates(location?: string): Coordinate | undefined {
  if (!location) return undefined;
  const normalized = normalizeLocation(location);
  if (CITY_COORDINATES[normalized]) return CITY_COORDINATES[normalized];
  const parts = normalized.split(",").map((part) => part.trim());
  for (const part of parts)
    if (CITY_COORDINATES[part]) return CITY_COORDINATES[part];
  const match = Object.keys(CITY_COORDINATES).find(
    (city) =>
      normalized.startsWith(`${city} `) || normalized.startsWith(`${city},`),
  );
  return match ? CITY_COORDINATES[match] : undefined;
}

function clampProgress(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
}

function toTimestamp(value?: string | Date | null): number | null {
  if (!value) return null;
  const timestamp =
    value instanceof Date ? value.getTime() : new Date(value).getTime();
  return Number.isFinite(timestamp) ? timestamp : null;
}

function distanceBetween(a: Coordinate, b: Coordinate): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const earthRadius = 6371;
  const dLat = radians(b[0] - a[0]);
  const dLon = radians(b[1] - a[1]);
  const lat1 = radians(a[0]);
  const lat2 = radians(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return earthRadius * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
}

function calculateMovement(points: Coordinate[], progress: number): Movement {
  if (!points.length) return { traveled: [], position: null, remaining: [] };
  if (points.length === 1)
    return { traveled: points, position: points[0], remaining: [] };
  const lengths = points
    .slice(0, -1)
    .map((point, index) => distanceBetween(point, points[index + 1]));
  const total = lengths.reduce((sum, length) => sum + length, 0);
  if (!total)
    return {
      traveled: points,
      position: points[points.length - 1],
      remaining: [],
    };
  const target = total * clampProgress(progress);
  const traveled: Coordinate[] = [points[0]];
  let covered = 0;
  for (let index = 0; index < lengths.length; index++) {
    const length = lengths[index];
    const start = points[index];
    const end = points[index + 1];
    if (target >= covered + length) {
      traveled.push(end);
      covered += length;
      continue;
    }
    const ratio = length > 0 ? clampProgress((target - covered) / length) : 0;
    const position: Coordinate = [
      start[0] + (end[0] - start[0]) * ratio,
      start[1] + (end[1] - start[1]) * ratio,
    ];
    if (ratio > 0) traveled.push(position);
    return {
      traveled,
      position,
      remaining: [position, ...points.slice(index + 1)],
    };
  }
  return {
    traveled: points,
    position: points[points.length - 1],
    remaining: [],
  };
}

function FitRoute({ points }: { points: Coordinate[] }) {
  const map = useMap();
  useEffect(() => {
    if (points.length >= 2)
      map.fitBounds(points, { padding: [40, 40], maxZoom: 6 });
    else if (points.length === 1) map.setView(points[0], 6);
    map.invalidateSize();
  }, [map, points]);
  return null;
}

function formatTimer(milliseconds: number): string {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(remainder).padStart(2, "0")}`;
}

export default function PackageRouteMap({
  pkg,
  isAdmin = false,
}: PackageRouteMapProps) {
  const { stopPackageRoute, resumePackageRoute, refreshPackages } =
    usePackages();
  const routePackage = pkg as RoutePackage;
  const [now, setNow] = useState(() => Date.now());
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const refreshRef = useRef(refreshPackages);

  useEffect(() => {
    refreshRef.current = refreshPackages;
  }, [refreshPackages]);

  const isInTransit = pkg.status === "In Transit";
  const isDelivered = pkg.status === "Delivered";
  const isStopped = routePackage.routeStatus === "STOPPED";
  const routeCanMove = isInTransit && !isStopped;

  // The ETA is the authoritative route deadline. Do not use the old 15-minute
  // demo duration, and do not use routeUpdatedAt as the movement start time.
  const savedProgress = clampProgress(Number(routePackage.routeProgress ?? 0));
  const etaTimestamp = toTimestamp(routePackage.estimatedDelivery);
  const startedTimestamp = toTimestamp(routePackage.routeStartedAt);
  const legacyDuration = Number(routePackage.routeDurationMs ?? 0);

  const progress = useMemo(() => {
    if (isDelivered) return 1;
    if (!routeCanMove) return savedProgress;

    if (etaTimestamp !== null && startedTimestamp !== null) {
      if (now >= etaTimestamp) return 1;
      const totalRemainingWindow = etaTimestamp - startedTimestamp;
      if (totalRemainingWindow <= 0) return 1;
      const elapsed = Math.max(0, now - startedTimestamp);
      return clampProgress(
        savedProgress + (elapsed / totalRemainingWindow) * (1 - savedProgress),
      );
    }

    // Compatibility fallback for older records that do not yet have an ETA
    // or route start timestamp. New shipments should use estimatedDelivery.
    if (startedTimestamp !== null && legacyDuration > 0) {
      return clampProgress(
        savedProgress + Math.max(0, now - startedTimestamp) / legacyDuration,
      );
    }
    return savedProgress;
  }, [
    isDelivered,
    routeCanMove,
    savedProgress,
    etaTimestamp,
    startedTimestamp,
    now,
    legacyDuration,
  ]);

  const isRunning = routeCanMove && progress < 1;
  const remainingMs =
    etaTimestamp !== null
      ? Math.max(0, etaTimestamp - now)
      : startedTimestamp !== null && legacyDuration > 0
        ? Math.max(
            0,
            legacyDuration * (1 - savedProgress) -
              Math.max(0, now - startedTimestamp),
          )
        : 0;

  const stops = useMemo<RouteStop[]>(() => {
    const originCoordinates = getCoordinates(pkg.origin);
    const destinationCoordinates = getCoordinates(pkg.destination);
    if (!originCoordinates || !destinationCoordinates) return [];

    const origin: RouteStop = {
      id: "origin",
      location: pkg.origin,
      coordinates: originCoordinates,
      kind: "origin",
      description: "Shipment origin",
    };
    const destination: RouteStop = {
      id: "destination",
      location: pkg.destination,
      coordinates: destinationCoordinates,
      kind: "destination",
      description: "Final destination",
    };

    // Hide origin/destination event duplicates so the checkpoint list stays clean.
    const eventStops: RouteStop[] = [...(pkg.events ?? [])]
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
      .flatMap((event, index) => {
        const coordinates = getCoordinates(event.location);
        if (!coordinates) return [];
        const isEndpoint =
          (coordinates[0] === originCoordinates[0] &&
            coordinates[1] === originCoordinates[1]) ||
          (coordinates[0] === destinationCoordinates[0] &&
            coordinates[1] === destinationCoordinates[1]);
        if (isEndpoint) return [];
        return [
          {
            id: `event-${index}`,
            location: event.location,
            coordinates,
            kind: "event" as const,
            description: event.description,
            date: event.date,
          },
        ];
      });

    const hasCheckpoint =
      typeof routePackage.stopLatitude === "number" &&
      Number.isFinite(routePackage.stopLatitude) &&
      typeof routePackage.stopLongitude === "number" &&
      Number.isFinite(routePackage.stopLongitude);
    const checkpoint: RouteStop[] =
      isStopped && hasCheckpoint
        ? [
            {
              id: "admin-checkpoint",
              location: routePackage.stopLocation || "Admin checkpoint",
              coordinates: [
                routePackage.stopLatitude!,
                routePackage.stopLongitude!,
              ],
              kind: "checkpoint",
              description: "Shipment route paused at this checkpoint",
              date: routePackage.routeUpdatedAt
                ? String(routePackage.routeUpdatedAt)
                : undefined,
            },
          ]
        : [];

    return [origin, ...eventStops, ...checkpoint, destination];
  }, [
    pkg.origin,
    pkg.destination,
    pkg.events,
    routePackage.stopLatitude,
    routePackage.stopLongitude,
    routePackage.stopLocation,
    routePackage.routeUpdatedAt,
    isStopped,
  ]);

  const routePoints = useMemo(
    () => stops.map((stop) => stop.coordinates),
    [stops],
  );
  const movement = useMemo(
    () => calculateMovement(routePoints, progress),
    [routePoints, progress],
  );
  const hasValidRoute = routePoints.length >= 2 && movement.position !== null;
  const progressPercentage = Math.round(progress * 100);

  useEffect(() => {
    if (!routeCanMove) return;
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, [routeCanMove]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      void refreshRef.current();
    }, REFRESH_INTERVAL);
    return () => window.clearInterval(interval);
  }, []);

  async function handlePause() {
    if (!movement.position || !isAdmin || !isRunning) return;
    setActionLoading(true);
    setActionError("");
    try {
      await stopPackageRoute(pkg.id, {
        location: "Admin route checkpoint",
        latitude: movement.position[0],
        longitude: movement.position[1],
        progress: clampProgress(progress),
      });
      await refreshPackages();
    } catch (error) {
      console.error("Unable to pause shipment route:", error);
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not pause the shipment route.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  async function handleResume() {
    if (!isAdmin || !isStopped) return;
    setActionLoading(true);
    setActionError("");
    try {
      await resumePackageRoute(pkg.id);
      await refreshPackages();
    } catch (error) {
      console.error("Unable to resume shipment route:", error);
      setActionError(
        error instanceof Error
          ? error.message
          : "Could not resume the shipment route.",
      );
    } finally {
      setActionLoading(false);
    }
  }

  return (
    <Card className="overflow-hidden">
      <div className="space-y-6 font-sans antialiased text-[15px] leading-relaxed">
        {/* Header */}

        {/* Origin and destination */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-[#17263B] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <MapPin className="h-4 w-4 text-emerald-400" /> Origin
            </div>
            <p className="mt-2 text-base font-semibold leading-snug text-white">
              {pkg.origin}
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#17263B] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
              <MapPin className="h-4 w-4 text-[#C6A15B]" /> Destination
            </div>
            <p className="mt-2 text-base font-semibold leading-snug text-white">
              {pkg.destination}
            </p>
          </div>
        </div>

        {/* Map */}
        {hasValidRoute ? (
          <div className="relative h-[320px] overflow-hidden rounded-xl border border-white/10 bg-[#17263B] sm:h-[420px] lg:h-[460px]">
            <MapContainer
              key={pkg.id}
              center={routePoints[0]}
              zoom={5}
              scrollWheelZoom
              className="h-full w-full">
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <FitRoute points={routePoints} />
              <Polyline
                positions={routePoints}
                pathOptions={{
                  color: "#64748b",
                  weight: 4,
                  opacity: 0.55,
                  dashArray: "6 8",
                }}
              />
              {movement.traveled.length >= 2 && (
                <Polyline
                  positions={movement.traveled}
                  pathOptions={{ color: "#16a34a", weight: 5, opacity: 0.95 }}
                />
              )}
              {movement.remaining.length >= 2 && (
                <Polyline
                  positions={movement.remaining}
                  pathOptions={{
                    color: "#C6A15B",
                    weight: 4,
                    opacity: 0.9,
                    dashArray: "7 9",
                  }}
                />
              )}
              {stops.map((stop) => (
                <CircleMarker
                  key={stop.id}
                  center={stop.coordinates}
                  radius={
                    stop.kind === "origin" || stop.kind === "destination"
                      ? 9
                      : 6
                  }
                  pathOptions={{
                    color: "#fff",
                    weight: 2,
                    fillColor:
                      stop.kind === "origin"
                        ? "#16a34a"
                        : stop.kind === "destination"
                          ? "#C6A15B"
                          : stop.kind === "checkpoint"
                            ? "#f59e0b"
                            : "#3b82f6",
                    fillOpacity: 1,
                  }}>
                  <Popup>
                    <div className="space-y-1">
                      <strong>{stop.location}</strong>
                      {stop.description && <p>{stop.description}</p>}
                      {stop.date && (
                        <p>{new Date(stop.date).toLocaleString()}</p>
                      )}
                    </div>
                  </Popup>
                </CircleMarker>
              ))}
              {movement.position && isInTransit && (
                <CircleMarker
                  center={movement.position}
                  radius={12}
                  pathOptions={{
                    color: "#fff",
                    weight: 3,
                    fillColor: isStopped ? "#f59e0b" : "#16a34a",
                    fillOpacity: 1,
                  }}>
                  <Popup>
                    <div className="space-y-1">
                      <strong>
                        {isStopped
                          ? "Shipment route paused"
                          : progress >= 1
                            ? "Destination reached"
                            : "Shipment in transit"}
                      </strong>
                      <p>{progressPercentage}% route progress</p>
                    </div>
                  </Popup>
                </CircleMarker>
              )}
            </MapContainer>
            <div className="absolute left-3 top-3 z-[1000] rounded-lg border border-white/10 bg-[#101B2D]/95 px-3 py-2 shadow-lg">
              <div className="flex items-center gap-2">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${isRunning ? "animate-pulse bg-green-400" : isStopped ? "bg-amber-400" : "bg-slate-400"}`}
                />
                <span className="text-sm font-bold text-white">
                  {isRunning
                    ? "Movement active"
                    : isStopped
                      ? "Movement paused"
                      : progress >= 1 && isInTransit
                        ? "Destination reached"
                        : "Route overview"}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex min-h-[260px] flex-col items-center justify-center rounded-xl border border-white/10 bg-[#17263B] p-6 text-center">
            <Navigation className="mb-3 h-9 w-9 text-[#C6A15B]" />
            <h4 className="text-lg font-bold text-white">
              Route map unavailable
            </h4>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-300">
              We could not find coordinates for the origin or destination. Check
              the city names or add these locations to the route coordinate
              list.
            </p>
            <div className="mt-4 space-y-2 text-sm font-medium text-slate-400">
              <p>Origin: {pkg.origin}</p>
              <p>Destination: {pkg.destination}</p>
            </div>
          </div>
        )}

        {/* Progress */}
        <div className="space-y-3 p-4 ">
          <div className="flex items-center justify-between gap-3">
            <span className="text-base font-semibold text-black">
              Route progress
            </span>
            <span className="text-base font-bold tabular-nums text-[#E5C47D]">
              {progressPercentage}%
            </span>
          </div>
          <div className="h-3 overflow-hidden rounded-full bg-[#26364D]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-green-600 to-[#C6A15B] transition-[width] duration-500"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
          <div className="flex justify-between text-sm font-medium text-slate-400">
            <span>Origin</span>
            <span>Destination</span>
          </div>
        </div>

        {/* Timer and admin controls */}
        <div className="rounded-xl border border-white/10 bg-[#17263B] p-4 sm:p-5">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2 text-slate-200">
                <Clock className="h-4 w-4 text-[#C6A15B]" />
                <span className="text-sm font-semibold">
                  Time until estimated delivery
                </span>
              </div>
              <p className="mt-3 font-mono text-3xl font-bold tracking-wider text-white sm:text-4xl">
                {isDelivered || (etaTimestamp !== null && remainingMs <= 0)
                  ? "00:00:00"
                  : formatTimer(remainingMs)}
              </p>
              <p className="mt-2 text-sm font-medium text-slate-300">
                {isDelivered
                  ? "Shipment delivered"
                  : isStopped
                    ? "Route movement is paused"
                    : progress >= 1 && isInTransit
                      ? "Estimated arrival time reached — awaiting backend status refresh"
                      : isRunning
                        ? "Route movement is active"
                        : isInTransit
                          ? "Waiting for route movement to start"
                          : "Shipment has not entered transit"}
              </p>
            </div>
            {isAdmin && isInTransit && progress < 1 && (
              <button
                type="button"
                disabled={actionLoading}
                onClick={() => {
                  if (isStopped) void handleResume();
                  else void handlePause();
                }}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#C6A15B] px-5 py-3 text-sm font-bold text-[#101B2D] transition hover:bg-[#E5C47D] disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto">
                {actionLoading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : isStopped ? (
                  <Play className="h-4 w-4" />
                ) : (
                  <Pause className="h-4 w-4" />
                )}
                {actionLoading
                  ? "Updating route..."
                  : isStopped
                    ? "Resume Route"
                    : "Pause Route"}
              </button>
            )}
          </div>
          {actionError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>{actionError}</p>
            </div>
          )}
          {isAdmin && progress >= 1 && isInTransit && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-500/20 bg-amber-500/10 p-3 text-sm text-amber-200">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                The estimated arrival time has been reached. The backend should
                update the shipment to Arrived when the package is refreshed.
                Delivered remains an administrator-controlled status.
              </p>
            </div>
          )}
        </div>

        {/* Note */}
        <div className="rounded-lg border border-white/10 bg-[#101B2D]/60 p-4">
          <p className="text-sm leading-relaxed text-slate-300">
            This map displays an estimated route using city coordinates. It is a
            visual simulation, not live GPS tracking. Route progress follows the
            estimated delivery date. Pause and resume actions are synchronized
            through the Meridian Cargo backend.
          </p>
        </div>
      </div>
    </Card>
  );
}
