import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { CargoPackage, PackageStatus } from "@/types";
import { useAuth } from "@/contexts/AuthContext";

// =====================================================
// TYPES
// =====================================================

export interface StopRouteInput {
  location: string;
  latitude: number;
  longitude: number;
  progress: number;
}

export type PackageWithRoute = CargoPackage & {
  routeProgress?: number;
  routeStatus?: "MOVING" | "STOPPED";
  routeDurationMs?: number;
  routeStartedAt?: string | null;
  routeUpdatedAt?: string | null;
  stopLocation?: string | null;
  stopLatitude?: number | null;
  stopLongitude?: number | null;
};

interface PackageContextValue {
  packages: PackageWithRoute[];
  loading: boolean;
  error: string | null;

  refreshPackages: () => Promise<void>;

  createPackage: (
    pkg: Omit<CargoPackage, "id" | "trackingNumber" | "createdAt">,
  ) => Promise<CargoPackage>;

  updatePackage: (id: string, updates: Partial<CargoPackage>) => Promise<void>;

  updateStatus: (id: string, status: PackageStatus) => Promise<void>;

  stopPackageRoute: (id: string, input: StopRouteInput) => Promise<void>;

  resumePackageRoute: (id: string) => Promise<void>;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
  }>;
}

interface PackagePageResponse {
  packages: {
    items: PackageWithRoute[];
    total: number;
    page: number;
    limit: number;
  };
}

interface CreatePackageResponse {
  createPackage: CargoPackage;
}

interface UpdatePackageResponse {
  updatePackage: PackageWithRoute;
}

interface UpdateStatusResponse {
  updatePackageStatus: PackageWithRoute;
}

interface StopPackageRouteResponse {
  stopPackageRoute: PackageWithRoute;
}

interface ResumePackageRouteResponse {
  resumePackageRoute: PackageWithRoute;
}

// =====================================================
// CONTEXT
// =====================================================

const PackageContext = createContext<PackageContextValue | null>(null);
const configuredGraphQLUrl = import.meta.env.VITE_GRAPHQL_URL?.trim();

const GRAPHQL_URL = configuredGraphQLUrl
  ? `${configuredGraphQLUrl.replace(/\/+$/, "").replace(/\/graphql$/i, "")}/graphql`
  : import.meta.env.DEV
    ? "http://localhost:4000/graphql"
    : "/api/graphql";
// =====================================================
// DATE VALIDATION
// =====================================================

function normalizeEstimatedDelivery(value: unknown): string | undefined {
  // Empty dates should not be sent to the backend.
  // The backend can calculate the estimated delivery automatically.
  if (value === undefined || value === null || String(value).trim() === "") {
    return undefined;
  }

  let date: Date;

  if (value instanceof Date) {
    date = new Date(value.getTime());
  } else {
    const dateString = String(value).trim();

    // Handle HTML date input values: YYYY-MM-DD
    if (/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
      const [year, month, day] = dateString.split("-").map(Number);

      date = new Date(Date.UTC(year, month - 1, day, 12));

      // Reject impossible calendar dates such as February 31.
      if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
      ) {
        throw new Error("Invalid estimated delivery date.");
      }
    } else {
      // Handle valid ISO date strings.
      date = new Date(dateString);
    }
  }

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid estimated delivery date.");
  }

  return date.toISOString();
}

// =====================================================
// GRAPHQL PACKAGE FIELDS
// =====================================================

const PACKAGE_FIELDS = `
  id
  customerId
  trackingNumber

  senderName
  senderEmail
  senderPhone

  receiverName
  receiverEmail
  receiverPhone

  origin
  destination

  method
  description
  weight

  dimensions {
    length
    width
    height
    unit
  }

  specialInstructions
  estimatedCost
  estimatedDelivery
  status

  routeProgress
  routeStatus
  routeDurationMs
  routeStartedAt
  routeUpdatedAt

  stopLocation
  stopLatitude
  stopLongitude

  events {
    date
    location
    description
    status
  }

  createdAt
  updatedAt
`;

// =====================================================
// NORMALIZE PACKAGE DATA
// =====================================================

function normalizePackage(pkg: PackageWithRoute): PackageWithRoute {
  const rawCustomerId = (pkg as any).customerId;

  const customerId =
    typeof rawCustomerId === "object" && rawCustomerId !== null
      ? (rawCustomerId._id ?? rawCustomerId.id ?? "")
      : (rawCustomerId ?? "");

  return {
    ...pkg,

    id: String(pkg.id),
    customerId: String(customerId),

    status: String(pkg.status).replace(/_/g, " ") as PackageStatus,

    estimatedCost: Number(pkg.estimatedCost ?? 0),

    routeProgress: Number(pkg.routeProgress ?? 0),

    routeStatus: pkg.routeStatus === "MOVING" ? "MOVING" : "STOPPED",

    routeDurationMs: Number(pkg.routeDurationMs ?? 15 * 60 * 1000),

    routeStartedAt: pkg.routeStartedAt ?? null,
    routeUpdatedAt: pkg.routeUpdatedAt ?? null,

    stopLocation: pkg.stopLocation ?? null,
    stopLatitude: pkg.stopLatitude ?? null,
    stopLongitude: pkg.stopLongitude ?? null,

    events: (pkg.events ?? []).map((event) => ({
      ...event,
      date: String(event.date),
      status: String(event.status).replace(/_/g, " ") as PackageStatus,
    })),
  };
}

// =====================================================
// GRAPHQL REQUEST
// =====================================================

async function graphqlRequest<T>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<T> {
  console.groupCollapsed("[PackageContext] GraphQL request");

  console.log("Endpoint:", GRAPHQL_URL);
  console.log("Variables:", variables);

  try {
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

    console.log("HTTP status:", response.status);

    const result = (await response.json()) as GraphQLResponse<T>;

    console.log("GraphQL response:", result);

    if (!response.ok) {
      throw new Error(`Backend request failed with HTTP ${response.status}`);
    }

    if (result.errors?.length) {
      throw new Error(result.errors.map((error) => error.message).join("; "));
    }

    if (!result.data) {
      throw new Error("The backend returned no GraphQL data.");
    }

    return result.data;
  } catch (error) {
    console.error("[PackageContext] GraphQL request failed:", error);
    throw error;
  } finally {
    console.groupEnd();
  }
}

// =====================================================
// PROVIDER
// =====================================================

export function PackageProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();

  const [packages, setPackages] = useState<PackageWithRoute[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // const customerId = user?.id ? String(user.id) : "";
  // const isAdmin = user?.role?.toLowerCase() === "admin";

  // ===================================================
  // FETCH PACKAGES
  // ===================================================

  const refreshPackages = useCallback(async () => {
    // Wait until AuthContext finishes restoring the session.
    if (authLoading) {
      console.log("[PackageContext] Waiting for authentication restoration...");

      setLoading(true);
      return;
    }

    // No authenticated user after session restoration.
    if (!user?.id) {
      console.warn(
        "[PackageContext] No authenticated user. Packages not requested.",
      );

      setPackages([]);
      setLoading(false);
      setError(null);
      return;
    }

    const authenticatedUserId = String(user.id);
    const admin = user.role?.toLowerCase() === "admin";

    console.group("[PackageContext] Loading packages");

    console.log("Authenticated user:", user);
    console.log("Authenticated user ID:", authenticatedUserId);
    console.log("Authenticated role:", user.role);
    console.log("Is administrator:", admin);

    setLoading(true);
    setError(null);

    try {
      const query = `
      query GetPackages($page: Int, $limit: Int) {
        packages(page: $page, limit: $limit) {
          items {
            ${PACKAGE_FIELDS}
          }
          total
          page
          limit
        }
      }
    `;

      const result = await graphqlRequest<PackagePageResponse>(query, {
        page: 1,
        limit: 100,
      });

      const receivedPackages = result.packages?.items ?? [];

      console.log("Backend total:", result.packages?.total);
      console.log("Packages received:", receivedPackages);

      const normalizedPackages = receivedPackages.map(normalizePackage);

      console.table(
        normalizedPackages.map((pkg) => ({
          id: pkg.id,
          trackingNumber: pkg.trackingNumber,
          customerId: pkg.customerId,
          loggedInUserId: authenticatedUserId,
          belongsToUser: pkg.customerId === authenticatedUserId,
          status: pkg.status,
        })),
      );

      const visiblePackages = admin
        ? normalizedPackages
        : normalizedPackages.filter(
            (pkg) => pkg.customerId === authenticatedUserId,
          );

      console.log("Packages visible:", visiblePackages.length);

      setPackages(visiblePackages);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Unable to load packages.";

      console.error("[PackageContext] Unable to load packages:", err);

      setError(message);
      setPackages([]);
    } finally {
      setLoading(false);
      console.groupEnd();
    }
  }, [authLoading, user]);

  useEffect(() => {
    void refreshPackages();
  }, [refreshPackages]);

  // ===================================================
  // CREATE PACKAGE
  // ===================================================

  const createPackage = useCallback<PackageContextValue["createPackage"]>(
    async (data) => {
      console.group("[PackageContext] Creating package");

      console.log("Package input:", data);
      console.log("Authenticated user:", user);

      try {
        const mutation = `
          mutation CreatePackage($input: CreatePackageInput!) {
            createPackage(input: $input) {
              ${PACKAGE_FIELDS}
            }
          }
        `;

        const result = await graphqlRequest<CreatePackageResponse>(mutation, {
          input: data,
        });

        const createdPackage = normalizePackage(
          result.createPackage as PackageWithRoute,
        );

        console.log("Created package:", createdPackage);

        await refreshPackages();

        return createdPackage;
      } catch (err) {
        console.error("[PackageContext] Package creation failed:", err);
        throw err;
      } finally {
        console.groupEnd();
      }
    },
    [refreshPackages, user],
  );

  // ===================================================
  // UPDATE PACKAGE DETAILS
  // ===================================================

  const updatePackage = useCallback<PackageContextValue["updatePackage"]>(
    async (id, updates) => {
      console.group("[PackageContext] Updating package");

      console.log("Package ID:", id);
      console.log("Original updates:", updates);

      try {
        const {
          id: _id,
          customerId: _customerId,
          trackingNumber: _trackingNumber,
          createdAt: _createdAt,
          events: _events,
          status: _status,
          estimatedDelivery: rawEstimatedDelivery,
          ...otherUpdates
        } = updates;

        // Normalize the estimated delivery date before sending.
        const estimatedDelivery =
          normalizeEstimatedDelivery(rawEstimatedDelivery);

        // Do not send an empty estimatedDelivery field.
        // This allows the backend to calculate it automatically.
        const input = {
          ...otherUpdates,
          ...(estimatedDelivery ? { estimatedDelivery } : {}),
        };

        console.log("Normalized estimated delivery:", estimatedDelivery);
        console.log("Final update input:", input);

        const mutation = `
          mutation UpdatePackage(
            $id: ID!
            $input: UpdatePackageInput!
          ) {
            updatePackage(id: $id, input: $input) {
              ${PACKAGE_FIELDS}
            }
          }
        `;

        const result = await graphqlRequest<UpdatePackageResponse>(mutation, {
          id,
          input,
        });

        console.log("Updated package:", result.updatePackage);

        await refreshPackages();
      } catch (err) {
        console.error("[PackageContext] Package update failed:", err);
        throw err;
      } finally {
        console.groupEnd();
      }
    },
    [refreshPackages],
  );

  // ===================================================
  // UPDATE SHIPMENT STATUS
  // ===================================================

  const updateStatus = useCallback<PackageContextValue["updateStatus"]>(
    async (id, status) => {
      console.group("[PackageContext] Updating shipment status");

      console.log("Package ID:", id);
      console.log("New status:", status);

      try {
        const mutation = `
          mutation UpdatePackageStatus(
            $id: ID!
            $input: UpdatePackageStatusInput!
          ) {
            updatePackageStatus(id: $id, input: $input) {
              ${PACKAGE_FIELDS}
            }
          }
        `;

        const result = await graphqlRequest<UpdateStatusResponse>(mutation, {
          id,
          input: {
            status: String(status).replace(/ /g, "_"),
            location: "Operations",
            description: `Shipment status updated to ${status}`,
          },
        });

        console.log("Updated shipment:", result.updatePackageStatus);

        await refreshPackages();
      } catch (err) {
        console.error("[PackageContext] Status update failed:", err);
        throw err;
      } finally {
        console.groupEnd();
      }
    },
    [refreshPackages],
  );

  // ===================================================
  // STOP PACKAGE ROUTE
  // ===================================================

  const stopPackageRoute = useCallback<PackageContextValue["stopPackageRoute"]>(
    async (id, input) => {
      console.group("[PackageContext] Stopping shipment route");

      console.log("Package ID:", id);
      console.log("Checkpoint:", input);

      try {
        const mutation = `
          mutation StopPackageRoute(
            $id: ID!
            $input: StopPackageRouteInput!
          ) {
            stopPackageRoute(id: $id, input: $input) {
              ${PACKAGE_FIELDS}
            }
          }
        `;

        const result = await graphqlRequest<StopPackageRouteResponse>(
          mutation,
          {
            id,
            input: {
              location: input.location,
              latitude: input.latitude,
              longitude: input.longitude,
              progress: input.progress,
            },
          },
        );

        console.log("Route stopped:", result.stopPackageRoute);

        await refreshPackages();
      } catch (err) {
        console.error("[PackageContext] Unable to stop route:", err);
        throw err;
      } finally {
        console.groupEnd();
      }
    },
    [refreshPackages],
  );

  // ===================================================
  // RESUME PACKAGE ROUTE
  // ===================================================

  const resumePackageRoute = useCallback<
    PackageContextValue["resumePackageRoute"]
  >(
    async (id) => {
      console.group("[PackageContext] Resuming shipment route");

      console.log("Package ID:", id);

      try {
        const mutation = `
          mutation ResumePackageRoute($id: ID!) {
            resumePackageRoute(id: $id) {
              ${PACKAGE_FIELDS}
            }
          }
        `;

        const result = await graphqlRequest<ResumePackageRouteResponse>(
          mutation,
          { id },
        );

        console.log("Route resumed:", result.resumePackageRoute);

        await refreshPackages();
      } catch (err) {
        console.error("[PackageContext] Unable to resume route:", err);
        throw err;
      } finally {
        console.groupEnd();
      }
    },
    [refreshPackages],
  );

  // ===================================================
  // CONTEXT VALUE
  // ===================================================

  const value = useMemo(
    () => ({
      packages,
      loading,
      error,
      refreshPackages,
      createPackage,
      updatePackage,
      updateStatus,
      stopPackageRoute,
      resumePackageRoute,
    }),
    [
      packages,
      loading,
      error,
      refreshPackages,
      createPackage,
      updatePackage,
      updateStatus,
      stopPackageRoute,
      resumePackageRoute,
    ],
  );

  return (
    <PackageContext.Provider value={value}>{children}</PackageContext.Provider>
  );
}

// =====================================================
// CUSTOM HOOK
// =====================================================

export function usePackages(): PackageContextValue {
  const context = useContext(PackageContext);

  if (!context) {
    throw new Error("usePackages must be used within PackageProvider");
  }

  return context;
}
