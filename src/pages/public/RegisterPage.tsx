import { useState, type FormEvent, type ChangeEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserPlus, Eye, EyeOff } from "lucide-react";

import AuthLayout from "@/layouts/AuthLayout";
import Button from "@/components/Button";
import { Input, Select } from "@/components/FormField";
import { useAuth } from "@/contexts/AuthContext";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    company: "",
    phone: "",
    country: "Nigeria",
    password: "",
    confirm: "",
  });

  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password visibility
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
      setForm((current) => ({
        ...current,
        [key]: e.target.value,
      }));
    };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (isSubmitting) return;

    setError("");

    const name = form.name.trim();
    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!name || !email || !password || !form.confirm) {
      setError("Please fill in all required fields.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== form.confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setIsSubmitting(true);

      const registeredUser = await register(name, email, password, {
        company: form.company.trim(),
        phone: form.phone.trim(),
        country: form.country,
      });

      if (registeredUser?.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Registration failed. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Book shipments, track cargo and manage everything in one portal.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Full Name"
            id="reg-name"
            required
            placeholder="Jane Smith"
            value={form.name}
            onChange={set("name")}
          />

          <Input
            label="Company"
            id="reg-company"
            placeholder="Acme Trading Co."
            value={form.company}
            onChange={set("company")}
          />
        </div>

        <Input
          label="Email"
          id="reg-email"
          type="email"
          required
          placeholder="you@company.com"
          value={form.email}
          onChange={set("email")}
        />

        <div className="grid gap-5 sm:grid-cols-2">
          <Input
            label="Phone"
            id="reg-phone"
            type="tel"
            placeholder="+234 800 000 0000"
            value={form.phone}
            onChange={set("phone")}
          />

          <Select
            label="Country"
            id="reg-country"
            value={form.country}
            onChange={set("country")}>
            {[
              "Nigeria",
              "United States",
              "United Kingdom",
              "Italy",
              "Japan",
              "Germany",
              "India",
              "Other",
            ].map((country) => (
              <option key={country} value={country}>
                {country}
              </option>
            ))}
          </Select>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {/* PASSWORD */}
          <div>
            <label
              htmlFor="reg-pass"
              className="mb-2 block text-sm font-medium text-charcoal-700">
              Password
            </label>

            <div className="relative">
              <input
                id="reg-pass"
                type={showPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Min. 6 characters"
                value={form.password}
                onChange={set("password")}
                className="w-full rounded-xl border border-charcoal-200 bg-white px-4 py-3 pr-12 text-sm text-charcoal-900 outline-none transition placeholder:text-charcoal-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
              />

              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-charcoal-400 transition hover:text-gold-700 focus:outline-none focus:ring-2 focus:ring-gold-500/30">
                {showPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* CONFIRM PASSWORD */}
          <div>
            <label
              htmlFor="reg-confirm"
              className="mb-2 block text-sm font-medium text-charcoal-700">
              Confirm Password
            </label>

            <div className="relative">
              <input
                id="reg-confirm"
                type={showConfirmPassword ? "text" : "password"}
                required
                minLength={6}
                autoComplete="new-password"
                placeholder="Repeat password"
                value={form.confirm}
                onChange={set("confirm")}
                className="w-full rounded-xl border border-charcoal-200 bg-white px-4 py-3 pr-12 text-sm text-charcoal-900 outline-none transition placeholder:text-charcoal-400 focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
              />

              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                aria-pressed={showConfirmPassword}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-charcoal-400 transition hover:text-gold-700 focus:outline-none focus:ring-2 focus:ring-gold-500/30">
                {showConfirmPassword ? (
                  <EyeOff className="h-5 w-5" />
                ) : (
                  <Eye className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            role="alert">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full"
          disabled={isSubmitting}>
          <UserPlus className="h-4 w-4" />
          {isSubmitting ? "Creating Account..." : "Create Account"}
        </Button>

        <p className="text-center text-sm text-charcoal-600">
          Already have an account?{" "}
          <Link
            to="/login"
            className="font-medium text-gold-700 hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
