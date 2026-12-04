import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { User } from "@/types";

// Local development uses the local backend.
// Production uses the Vercel proxy.
const configuredGraphQLUrl = import.meta.env.VITE_GRAPHQL_URL?.trim();

const GRAPHQL_URL = configuredGraphQLUrl
  ? `${configuredGraphQLUrl.replace(/\/+$/, "").replace(/\/graphql$/i, "")}/graphql`
  : import.meta.env.DEV
    ? "http://localhost:4000/graphql"
    : "/api/graphql";

console.log("[AuthContext] GraphQL endpoint:", GRAPHQL_URL);
interface BackendUser {
  id: string;
  name: string;
  email: string;
  company?: string | null;
  phone?: string | null;
  country?: string | null;
  role: "ADMIN" | "CUSTOMER";
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface RegisterDetails {
  company?: string;
  phone?: string;
  country?: string;
}

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (
    name: string,
    email: string,
    password: string,
    details?: RegisterDetails,
  ) => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{
    message: string;
  }>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// Send GraphQL requests to the configured backend.
async function graphqlRequest<T>(
  query: string,
  variables?: Record<string, unknown>,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(GRAPHQL_URL, {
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
  } catch (error) {
    console.error("GraphQL connection failed:", error);

    throw new Error(
      "Unable to connect to Meridian Cargo. Please check your internet connection or server.",
    );
  }

  let result: GraphQLResponse<T>;

  try {
    result = await response.json();
  } catch {
    throw new Error("The server returned an invalid response.");
  }

  if (!response.ok || result.errors?.length) {
    throw new Error(
      result.errors?.[0]?.message ||
        `Server request failed (${response.status}).`,
    );
  }

  if (!result.data) {
    throw new Error("The server did not return the expected data.");
  }

  return result.data;
}

// Convert backend user into frontend User type.
function toFrontendUser(backendUser: BackendUser): User {
  if (backendUser.role !== "ADMIN" && backendUser.role !== "CUSTOMER") {
    throw new Error("The server returned an invalid user role.");
  }

  return {
    id: backendUser.id,
    name: backendUser.name,
    email: backendUser.email,
    company: backendUser.company || undefined,
    phone: backendUser.phone || undefined,
    country: backendUser.country || "",
    role: backendUser.role === "ADMIN" ? "admin" : "customer",
    createdAt: backendUser.createdAt,
  } as User;
}

const USER_FIELDS = `
  id
  name
  email
  company
  phone
  country
  role
  isActive
  createdAt
  updatedAt
`;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore the session using the HTTP-only authentication cookie.
  const refreshUser = useCallback(async (): Promise<void> => {
    try {
      const data = await graphqlRequest<{
        me: BackendUser | null;
      }>(`
        query Me {
          me {
            ${USER_FIELDS}
          }
        }
      `);

      if (data.me && !data.me.isActive) {
        setUser(null);
        return;
      }

      setUser(data.me ? toFrontendUser(data.me) : null);
    } catch (error) {
      console.error("Session restoration failed:", error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshUser();
  }, [refreshUser]);

  // LOGIN
  const login = useCallback(
    async (email: string, password: string): Promise<User> => {
      const data = await graphqlRequest<{
        login: {
          token: string;
          user: BackendUser;
        };
      }>(
        `
          mutation Login($input: LoginInput!) {
            login(input: $input) {
              token
              user {
                ${USER_FIELDS}
              }
            }
          }
        `,
        {
          input: {
            email: email.trim().toLowerCase(),
            password,
          },
        },
      );

      if (!data.login?.user) {
        throw new Error("Login did not return user information.");
      }

      if (!data.login.user.isActive) {
        throw new Error("Your account is currently deactivated.");
      }

      const authenticatedUser = toFrontendUser(data.login.user);

      setUser(authenticatedUser);

      return authenticatedUser;
    },
    [],
  );

  // REGISTER
  const register = useCallback(
    async (
      name: string,
      email: string,
      password: string,
      details: RegisterDetails = {},
    ): Promise<User> => {
      const data = await graphqlRequest<{
        register: {
          token: string;
          user: BackendUser;
        };
      }>(
        `
          mutation Register($input: RegisterInput!) {
            register(input: $input) {
              token
              user {
                ${USER_FIELDS}
              }
            }
          }
        `,
        {
          input: {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            company: details.company?.trim() || undefined,
            phone: details.phone?.trim() || undefined,
            country: details.country?.trim() || undefined,
          },
        },
      );

      if (!data.register?.user) {
        throw new Error("Registration did not return user information.");
      }

      if (!data.register.user.isActive) {
        throw new Error("Your newly registered account is inactive.");
      }

      const registeredUser = toFrontendUser(data.register.user);

      setUser(registeredUser);

      return registeredUser;
    },
    [],
  );

  // LOGOUT
  const logout = useCallback(async (): Promise<void> => {
    try {
      await graphqlRequest<{ logout: boolean }>(`
        mutation Logout {
          logout
        }
      `);
    } finally {
      setUser(null);
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      login,
      register,
      logout,
      refreshUser,
    }),
    [user, loading, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// AUTH HOOK
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
