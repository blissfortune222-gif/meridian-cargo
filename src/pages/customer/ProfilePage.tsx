import { useEffect, useMemo, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  UserCircle,
  MapPin,
  Briefcase,
  Mail,
  Phone,
  CheckCircle2,
  Package,
  Loader2,
  AlertCircle,
  Save,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import StatCard from "@/components/StatCard";
import { Input } from "@/components/FormField";

import { useAuth } from "@/contexts/AuthContext";
import { usePackages } from "@/contexts/PackageContext";

import { formatDate } from "@/utils/format";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

const UPDATE_PROFILE_MUTATION = `
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      name
      email
      company
      phone
      country
      role
    }
  }
`;

type ProfileForm = {
  name: string;
  company: string;
  phone: string;
  country: string;
};

type UpdateProfileResponse = {
  data?: {
    updateProfile?: {
      id: string;
      name: string;
      email: string;
      company?: string;
      phone?: string;
      country?: string;
      role: string;
    };
  };
  errors?: Array<{
    message: string;
  }>;
};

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

export default function ProfilePage() {
  const { user, refreshUser } = useAuth();
  const { packages } = usePackages();

  const [form, setForm] = useState<ProfileForm>({
    name: "",
    company: "",
    phone: "",
    country: "",
  });

  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  // Populate form when the authenticated user is available.
  useEffect(() => {
    if (!user) return;

    setForm({
      name: user.name ?? "",
      company: user.company ?? "",
      phone: user.phone ?? "",
      country: user.country ?? "",
    });
  }, [user]);

  // Handle form changes.
  const handleChange =
    (key: keyof ProfileForm) => (event: ChangeEvent<HTMLInputElement>) => {
      setForm((current) => ({
        ...current,
        [key]: event.target.value,
      }));

      setSaved(false);
      setError("");
    };

  // Only count the logged-in customer's shipments.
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

      return matchesId || matchesEmail;
    });
  }, [packages, user]);

  const spend = mine
    .filter((pkg) => pkg.status !== "Cancelled")
    .reduce((total, pkg) => total + (Number(pkg.estimatedCost) || 0), 0);

  const lifetimeValue = spend.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 2,
  });

  // Save profile to the GraphQL backend.
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSaved(false);

    if (!form.name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!user) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(GRAPHQL_URL, {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: UPDATE_PROFILE_MUTATION,
          variables: {
            input: {
              name: form.name.trim(),
              company: form.company.trim(),
              phone: form.phone.trim(),
              country: form.country.trim(),
            },
          },
        }),
      });

      const result: UpdateProfileResponse = await response.json();

      if (!response.ok) {
        throw new Error(`Request failed with status ${response.status}`);
      }

      if (result.errors?.length) {
        throw new Error(result.errors[0].message);
      }

      if (!result.data?.updateProfile) {
        throw new Error("The server did not return the updated profile.");
      }

      // Refresh authenticated user information from the backend.
      await refreshUser();

      setSaved(true);
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to update your profile. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-w-0 space-y-7 text-[#102442] sm:space-y-8">
      <PageHeader
        title="My Profile"
        subtitle="Manage your account information and contact details."
      />

      {/* Profile Statistics */}
      <div className="grid gap-5 sm:grid-cols-3">
        <StatCard
          label="Shipments"
          value={String(mine.length)}
          icon={Package}
        />

        <StatCard
          label="Member Since"
          value={user?.createdAt ? formatDate(user.createdAt) : "—"}
          icon={UserCircle}
        />

        <StatCard
          label="Lifetime Value"
          value={lifetimeValue}
          icon={CheckCircle2}
        />
      </div>

      {/* Main Profile Content */}
      <div className="grid min-w-0 gap-6 lg:grid-cols-3">
        {/* Account Details */}
        <Card className="min-w-0 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 lg:col-span-2">
          <div className="border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100">
                <UserCircle className="h-6 w-6 text-[#102442]" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#102442]">
                  Account Details
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Update your personal and business information.
                </p>
              </div>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="mt-6 grid gap-5 sm:grid-cols-2">
            <Input
              label="Full Name"
              id="p-name"
              value={form.name}
              onChange={handleChange("name")}
              placeholder="Enter your full name"
            />

            <Input
              label="Company"
              id="p-company"
              value={form.company}
              onChange={handleChange("company")}
              placeholder="Enter your company name"
            />

            <div className="sm:col-span-2">
              <Input
                label="Email Address"
                id="p-email"
                type="email"
                value={user?.email ?? ""}
                disabled
              />

              <p className="mt-1.5 text-xs text-slate-500">
                Your registered email address cannot be changed here.
              </p>
            </div>

            <Input
              label="Phone Number"
              id="p-phone"
              type="tel"
              value={form.phone}
              onChange={handleChange("phone")}
              placeholder="Enter your phone number"
            />

            <Input
              label="Country"
              id="p-country"
              value={form.country}
              onChange={handleChange("country")}
              placeholder="Enter your country"
            />

            {/* Error Message */}
            {error && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 sm:col-span-2">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />

                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}

            {/* Success Message */}
            {saved && (
              <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 sm:col-span-2">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />

                <p className="text-sm font-medium text-emerald-700">
                  Your profile has been successfully updated.
                </p>
              </div>
            )}

            {/* Save Button */}
            <div className="flex flex-wrap items-center gap-4 border-t border-slate-200 pt-5 sm:col-span-2">
              <Button type="submit" variant="gold" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving Changes...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    Save Changes
                  </>
                )}
              </Button>
            </div>
          </form>
        </Card>

        {/* Contact Information */}
        <Card className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="border-b border-slate-200 pb-5">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-slate-100">
                <Briefcase className="h-5 w-5 text-[#102442]" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-[#102442]">
                  Contact on File
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your account contact information.
                </p>
              </div>
            </div>
          </div>

          <ul className="mt-5 space-y-5">
            <li className="flex min-w-0 items-start gap-3">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-[#A77B2D]" />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Email Address
                </p>

                <p className="mt-1 break-all text-sm font-medium text-[#102442]">
                  {user?.email || "Not provided"}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#A77B2D]" />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Phone Number
                </p>

                <p className="mt-1 break-words text-sm font-medium text-[#102442]">
                  {user?.phone || "Not provided"}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#A77B2D]" />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Country
                </p>

                <p className="mt-1 text-sm font-medium text-[#102442]">
                  {user?.country || "Not provided"}
                </p>
              </div>
            </li>

            <li className="flex items-start gap-3">
              <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-[#A77B2D]" />

              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Company
                </p>

                <p className="mt-1 break-words text-sm font-medium text-[#102442]">
                  {user?.company || "No company on file"}
                </p>
              </div>
            </li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
