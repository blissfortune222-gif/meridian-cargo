import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";
import * as yup from "yup";

import AuthLayout from "@/layouts/AuthLayout";
import Button from "@/components/Button";
import { Input } from "@/components/FormField";
import { useAuth } from "@/contexts/AuthContext";

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .required("Email address is required."),

  password: yup.string().required("Password is required."),
});

// Replace this with the actual administrator email.
const ADMIN_EMAIL = "admin@meridiancargo.com";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      await loginSchema.validate({ email, password }, { abortEarly: true });

      setIsSubmitting(true);

      const authenticatedUser = await login(email.trim(), password);

      if (!authenticatedUser?.email) {
        throw new Error(
          "Login succeeded but user information was not returned.",
        );
      }

      // Redirect based on authenticated user role
      if (authenticatedUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      if (err instanceof yup.ValidationError) {
        setError(err.message);
      } else {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to sign in. Please check your credentials and try again.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Sign in to manage your shipments and bookings.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Input
          label="Email"
          id="login-email"
          type="email"
          required
          placeholder="you@company.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <Input
          label="Password"
          id="login-password"
          type="password"
          required
          placeholder="••••••••"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={isSubmitting}
          className="w-full">
          <LogIn className="h-4 w-4" />
          {isSubmitting ? "Signing in..." : "Sign In"}
        </Button>

        <p className="text-center text-sm text-charcoal-600">
          New to Meridian?{" "}
          <Link
            to="/register"
            className="font-medium text-gold-700 hover:underline">
            Create an account
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}
