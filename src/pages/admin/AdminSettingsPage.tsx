import { useEffect, useState } from "react";
import {
  UserRound,
  ShieldCheck,
  CheckCircle2,
  Save,
  Loader2,
  AlertCircle,
} from "lucide-react";

import PageHeader from "@/components/PageHeader";
import Card from "@/components/Card";
import Button from "@/components/Button";
import { Input } from "@/components/FormField";
import { useAuth } from "@/contexts/AuthContext";

const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  "https://meridian-cargo-backend-o1ig.onrender.com/graphql";

interface ProfileDetails {
  name: string;
  email: string;
  phone: string;
  country: string;
}

const UPDATE_PROFILE_MUTATION = `
  mutation UpdateProfile($input: UpdateProfileInput!) {
    updateProfile(input: $input) {
      id
      name
      email
      phone
      country
      role
    }
  }
`;

export default function AdminSettingsPage() {
  const { user, refreshUser } = useAuth();

  const [details, setDetails] = useState<ProfileDetails>({
    name: user?.name ?? "",
    email: user?.email ?? "",
    phone: user?.phone ?? "",
    country: user?.country ?? "",
  });

  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setDetails({
      name: user?.name ?? "",
      email: user?.email ?? "",
      phone: user?.phone ?? "",
      country: user?.country ?? "",
    });
  }, [user]);

  const handleChange =
    (key: keyof ProfileDetails) => (e: React.ChangeEvent<HTMLInputElement>) => {
      setDetails((current) => ({
        ...current,
        [key]: e.target.value,
      }));

      setSaved(false);
      setError("");
    };

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setLoading(true);
    setSaved(false);
    setError("");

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
              name: details.name.trim(),
              phone: details.phone.trim(),
              country: details.country.trim(),
            },
          },
        }),
      });

      const result = await response.json();

      if (!response.ok || result.errors?.length) {
        throw new Error(
          result.errors?.[0]?.message || "Unable to update your profile.",
        );
      }

      if (!result.data?.updateProfile) {
        throw new Error("Profile update failed. Please try again.");
      }

      await refreshUser();
      setSaved(true);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while saving your details.",
      );
    } finally {
      setLoading(false);
    }
  };

  // Force white text and white placeholders.
  const inputCls = `
    !w-full
    !border-white/15
    !bg-[#101B2D]
    !text-white
    !caret-white
    placeholder:!text-white
    placeholder:!opacity-100
    focus:!border-[#C6A15B]
    focus:!ring-1
    focus:!ring-[#C6A15B]/30
    disabled:!text-white/70
    disabled:!opacity-100
  `;

  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 pb-10">
      <PageHeader
        title="Administrator Profile"
        subtitle="Manage your administrator account information."
      />

      {/* Profile Header */}
      <div className="relative overflow-hidden rounded-2xl border border-[#C6A15B]/20 bg-gradient-to-br from-[#17263B] via-[#101B2D] to-[#0B1422] p-5 sm:p-7">
        <div className="absolute -right-12 -top-16 h-48 w-48 rounded-full bg-[#C6A15B]/10 blur-3xl" />

        <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-[#C6A15B]/30 bg-[#C6A15B]/10">
            <UserRound className="h-8 w-8 text-[#E5C47D]" />
          </div>

          <div className="min-w-0">
            <h2 className="break-words font-display text-xl font-semibold text-white sm:text-2xl">
              {details.name || "Administrator"}
            </h2>

            <p className="mt-1 break-all text-sm text-slate-300">
              {details.email || "No email available"}
            </p>

            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-400">
                Administrator Account
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Administrator Information */}
      <Card className="overflow-hidden border border-white/[0.07] bg-[#17263B] p-0 shadow-xl shadow-black/10">
        <div className="border-b border-white/[0.07] px-5 py-5 sm:px-8">
          <h3 className="font-display text-lg font-semibold text-white">
            Personal Information
          </h3>

          <p className="mt-1 text-sm text-slate-300">
            Update your administrator contact information.
          </p>
        </div>

        <form onSubmit={handleSave} className="p-5  text-white sm:p-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="min-w-0">
              <Input
                id="admin-name"
                label="Full Name"
                placeholder="Enter your full name"
                value={details.name}
                onChange={handleChange("name")}
                className={inputCls}
                required
              />
            </div>

            <div className="min-w-0">
              <Input
                id="admin-email"
                label="Email Address"
                type="email"
                placeholder="Your email address"
                value={details.email}
                className={inputCls}
                disabled
              />
            </div>

            <div className="min-w-0">
              <Input
                id="admin-phone"
                label="Phone Number"
                type="tel"
                placeholder="Enter your phone number"
                value={details.phone}
                onChange={handleChange("phone")}
                className={inputCls}
              />
            </div>

            <div className="min-w-0">
              <Input
                id="admin-country"
                label="Country"
                placeholder="Enter your country"
                value={details.country}
                onChange={handleChange("country")}
                className={inputCls}
              />
            </div>
          </div>

          {/* Account Security */}
          <div className="mt-8 rounded-xl border border-white/[0.07] bg-[#101B2D] p-4 sm:p-5">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[#C6A15B]/10">
                <ShieldCheck className="h-5 w-5 text-[#E5C47D]" />
              </div>

              <div className="min-w-0">
                <h4 className="text-sm font-semibold text-white">
                  Account Security
                </h4>

                <p className="mt-1 text-xs leading-5 text-slate-300">
                  Your administrator account is protected by Meridian Cargo
                  authentication. Only authorized administrators can access
                  administration features.
                </p>
              </div>
            </div>
          </div>

          {/* Feedback */}
          <div className="mt-6 min-h-6">
            {saved && (
              <p className="flex items-center gap-2 text-sm font-medium text-emerald-400">
                <CheckCircle2 className="h-4 w-4" />
                Profile updated successfully.
              </p>
            )}

            {error && (
              <p className="flex items-center gap-2 text-sm font-medium text-red-400">
                <AlertCircle className="h-4 w-4" />
                {error}
              </p>
            )}
          </div>

          {/* Save Button */}
          <div className="mt-5 flex flex-col gap-4 border-t border-white/[0.07] pt-6 sm:flex-row sm:items-center sm:justify-end">
            <Button type="submit" variant="gold" disabled={loading}>
              <span className="flex items-center justify-center gap-2">
                {loading ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}

                {loading ? "Saving..." : "Save Changes"}
              </span>
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}
