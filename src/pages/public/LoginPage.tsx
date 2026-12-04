import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  LogIn,
  X,
  Mail,
  LockKeyhole,
  CheckCircle2,
  Loader2,
  ArrowLeft,
  ShieldCheck,
  Eye,
  EyeOff,
} from "lucide-react";
import * as yup from "yup";

import AuthLayout from "@/layouts/AuthLayout";
import Button from "@/components/Button";
import { Input } from "@/components/FormField";
import { useAuth } from "@/contexts/AuthContext";

// Local development uses localhost.
// Production uses the Vercel API proxy unless explicitly overridden.
const GRAPHQL_URL =
  import.meta.env.VITE_GRAPHQL_URL ||
  (import.meta.env.DEV ? "http://localhost:4000/graphql" : "/api/graphql");

const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .required("Email address is required."),
  password: yup.string().required("Password is required."),
});

interface GraphQLResponse<T> {
  data?: T;
  errors?: Array<{ message: string }>;
}

async function passwordRequest<T>(
  query: string,
  variables: Record<string, unknown>,
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(GRAPHQL_URL, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({ query, variables }),
    });
  } catch {
    throw new Error(
      "Cannot connect to Meridian Cargo server. Check that your backend is running.",
    );
  }

  const responseText = await response.text();

  if (!responseText.trim()) {
    throw new Error(
      `Backend returned an empty response. HTTP status: ${response.status}.`,
    );
  }

  let result: GraphQLResponse<T>;

  try {
    result = JSON.parse(responseText);
  } catch {
    throw new Error(
      `Backend returned invalid JSON. HTTP ${response.status}. Response: ${responseText.slice(0, 200)}`,
    );
  }

  if (!response.ok || result.errors?.length) {
    throw new Error(
      result.errors?.[0]?.message ||
        `Password request failed. HTTP ${response.status}`,
    );
  }

  if (!result.data) {
    throw new Error("Backend did not return GraphQL data.");
  }

  return result.data;
}

type ResetStep = "email" | "otp" | "success";

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Login state
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showLoginPassword, setShowLoginPassword] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Password reset state
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [resetStep, setResetStep] = useState<ResetStep>("email");
  const [resetEmail, setResetEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Password visibility
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [resetLoading, setResetLoading] = useState(false);
  const [resetError, setResetError] = useState("");
  const [resetMessage, setResetMessage] = useState("");

  const openPasswordModal = () => {
    setResetEmail(email.trim());
    setOtp("");
    setNewPassword("");
    setConfirmPassword("");
    setShowNewPassword(false);
    setShowConfirmPassword(false);
    setResetError("");
    setResetMessage("");
    setResetStep("email");
    setShowPasswordModal(true);
  };

  const closePasswordModal = () => {
    if (resetLoading) return;

    setShowPasswordModal(false);
    setResetError("");
    setResetMessage("");
    setShowNewPassword(false);
    setShowConfirmPassword(false);
  };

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

      if (authenticatedUser.role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }
    } catch (err) {
      setError(
        err instanceof yup.ValidationError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Unable to sign in. Please check your credentials.",
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  // STEP 1: Send OTP to email
  const handleForgotPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");

    const normalizedEmail = resetEmail.trim().toLowerCase();

    if (!normalizedEmail) {
      setResetError("Please enter your email address.");
      return;
    }

    setResetLoading(true);

    try {
      const data = await passwordRequest<{ forgotPassword: boolean }>(
        `
          mutation ForgotPassword($email: String!) {
            forgotPassword(email: $email)
          }
        `,
        { email: normalizedEmail },
      );

      if (!data.forgotPassword) {
        throw new Error("Unable to process your password-reset request.");
      }

      setResetEmail(normalizedEmail);
      setResetStep("otp");
      setResetMessage(
        "If an account exists with this email, a 6-digit verification code has been sent. Check your inbox and spam folder.",
      );
    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "Unable to send the verification code.",
      );
    } finally {
      setResetLoading(false);
    }
  };

  // STEP 2: Verify OTP and update password
  const handleResetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setResetError("");
    setResetMessage("");

    if (!/^\d{6}$/.test(otp)) {
      setResetError("Enter the complete 6-digit verification code.");
      return;
    }

    if (newPassword.length < 8) {
      setResetError("Your new password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setResetError("Your passwords do not match.");
      return;
    }

    setResetLoading(true);

    try {
      const data = await passwordRequest<{
        resetPasswordWithOtp: boolean;
      }>(
        `
          mutation ResetPasswordWithOtp(
            $email: String!
            $otp: String!
            $newPassword: String!
          ) {
            resetPasswordWithOtp(
              email: $email
              otp: $otp
              newPassword: $newPassword
            )
          }
        `,
        {
          email: resetEmail.trim().toLowerCase(),
          otp,
          newPassword,
        },
      );

      if (!data.resetPasswordWithOtp) {
        throw new Error("Password reset could not be completed.");
      }

      setResetStep("success");
      setOtp("");
      setNewPassword("");
      setConfirmPassword("");
      setShowNewPassword(false);
      setShowConfirmPassword(false);
      setResetMessage("Your password has been changed successfully.");
    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "Unable to reset your password. Please try again.",
      );
    } finally {
      setResetLoading(false);
    }
  };

  // Resend another OTP
  const handleResendOtp = async () => {
    setResetError("");
    setResetMessage("");
    setResetLoading(true);

    try {
      const data = await passwordRequest<{ forgotPassword: boolean }>(
        `
          mutation ForgotPassword($email: String!) {
            forgotPassword(email: $email)
          }
        `,
        { email: resetEmail.trim().toLowerCase() },
      );

      if (!data.forgotPassword) {
        throw new Error("Unable to resend the verification code.");
      }

      setOtp("");
      setResetMessage(
        "If an account exists with this email, a new verification code has been sent.",
      );
    } catch (err) {
      setResetError(
        err instanceof Error
          ? err.message
          : "Unable to resend the verification code.",
      );
    } finally {
      setResetLoading(false);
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

        <div>
          <label
            htmlFor="login-password"
            className="mb-2 block text-sm font-medium text-charcoal-700">
            Password
          </label>

          <div className="relative">
            <input
              id="login-password"
              type={showLoginPassword ? "text" : "password"}
              required
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-xl border border-charcoal-200 bg-white px-4 py-3 pr-12 text-sm outline-none transition focus:border-gold-500 focus:ring-2 focus:ring-gold-500/20"
            />

            <button
              type="button"
              onClick={() => setShowLoginPassword((prev) => !prev)}
              aria-label={showLoginPassword ? "Hide password" : "Show password"}
              aria-pressed={showLoginPassword}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-charcoal-400 transition hover:text-gold-700 focus:outline-none focus:ring-2 focus:ring-gold-500/30">
              {showLoginPassword ? (
                <EyeOff className="h-5 w-5" />
              ) : (
                <Eye className="h-5 w-5" />
              )}
            </button>
          </div>

          <div className="mt-2 flex justify-end">
            <button
              type="button"
              onClick={openPasswordModal}
              className="text-sm font-semibold text-[#B58A3A] transition hover:text-[#D2AA5B] hover:underline">
              Forgot password?
            </button>
          </div>
        </div>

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
          {isSubmitting ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <LogIn className="h-4 w-4" />
          )}
          {isSubmitting ? "Signing in..." : "Sign In"}
        </Button>

        <p className="text-center text-sm text-charcoal-600">
          New to Meridian?{" "}
          <Link
            to="/register"
            className="font-semibold text-gold-700 hover:underline">
            Create an account
          </Link>
        </p>
      </form>

      {/* PASSWORD RESET MODAL */}
      {showPasswordModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-[#050D1A]/80 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closePasswordModal();
          }}>
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="password-modal-title"
            className="relative my-auto w-full max-w-md overflow-hidden rounded-2xl border border-[#294568] bg-[#0B1B32] text-white shadow-2xl">
            <div className="border-b border-white/10 bg-[#102442] px-6 py-5">
              <button
                type="button"
                onClick={closePasswordModal}
                disabled={resetLoading}
                aria-label="Close modal"
                className="absolute right-4 top-4 rounded-lg p-2 text-blue-100 transition hover:bg-white/10 hover:text-white">
                <X className="h-5 w-5" />
              </button>

              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#D6B36A]/30 bg-[#D6B36A]/15 text-[#E4BD72]">
                {resetStep === "success" ? (
                  <CheckCircle2 className="h-6 w-6" />
                ) : resetStep === "otp" ? (
                  <ShieldCheck className="h-6 w-6" />
                ) : (
                  <LockKeyhole className="h-6 w-6" />
                )}
              </div>

              <h2 id="password-modal-title" className="pr-8 text-xl font-bold">
                {resetStep === "email"
                  ? "Forgot your password?"
                  : resetStep === "otp"
                    ? "Verify your email"
                    : "Password reset complete"}
              </h2>

              <p className="mt-2 text-sm leading-relaxed text-blue-100">
                {resetStep === "email"
                  ? "Enter your account email and we'll send you a 6-digit verification code."
                  : resetStep === "otp"
                    ? `Enter the 6-digit code sent to ${resetEmail}. Then choose your new password.`
                    : "Your Meridian Cargo account password has been updated."}
              </p>
            </div>

            <div className="p-6">
              {/* STEP 1: EMAIL */}
              {resetStep === "email" && (
                <form onSubmit={handleForgotPassword} className="space-y-5">
                  {resetError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                      {resetError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="reset-email"
                      className="mb-2 block text-sm font-semibold text-blue-100">
                      Email address
                    </label>

                    <div className="relative">
                      <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#D6B36A]" />
                      <input
                        id="reset-email"
                        type="email"
                        required
                        value={resetEmail}
                        onChange={(e) => setResetEmail(e.target.value)}
                        placeholder="you@company.com"
                        className="w-full rounded-xl border border-[#355174] bg-[#142B49] py-3 pl-10 pr-4 text-sm text-white outline-none transition placeholder:text-blue-200/50 focus:border-[#D6B36A] focus:ring-2 focus:ring-[#D6B36A]/20"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6B36A] px-5 py-3 font-bold text-[#102442] transition hover:bg-[#E7C782] disabled:cursor-not-allowed disabled:opacity-60">
                    {resetLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Mail className="h-4 w-4" />
                    )}
                    {resetLoading ? "Sending code..." : "Send OTP Code"}
                  </button>
                </form>
              )}

              {/* STEP 2: OTP + NEW PASSWORD */}
              {resetStep === "otp" && (
                <form onSubmit={handleResetPassword} className="space-y-5">
                  {resetMessage && (
                    <div
                      role="status"
                      className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-sm leading-relaxed text-emerald-200">
                      {resetMessage}
                    </div>
                  )}

                  {resetError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-200">
                      {resetError}
                    </div>
                  )}

                  <div>
                    <label
                      htmlFor="reset-otp"
                      className="mb-2 block text-sm font-semibold text-blue-100">
                      6-digit verification code
                    </label>

                    <input
                      id="reset-otp"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={otp}
                      onChange={(e) =>
                        setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                      }
                      placeholder="000000"
                      className="w-full rounded-xl border border-[#355174] bg-[#142B49] px-4 py-3 text-center text-2xl font-bold tracking-[0.5em] text-white outline-none transition placeholder:text-blue-200/30 focus:border-[#D6B36A] focus:ring-2 focus:ring-[#D6B36A]/20"
                    />
                  </div>

                  {/* NEW PASSWORD */}
                  <div>
                    <label
                      htmlFor="new-password"
                      className="mb-2 block text-sm font-semibold text-blue-100">
                      New password
                    </label>

                    <div className="relative">
                      <input
                        id="new-password"
                        type={showNewPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 8 characters"
                        className="w-full rounded-xl border border-[#355174] bg-[#142B49] px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-blue-200/50 focus:border-[#D6B36A] focus:ring-2 focus:ring-[#D6B36A]/20"
                      />

                      <button
                        type="button"
                        onClick={() => setShowNewPassword((prev) => !prev)}
                        aria-label={
                          showNewPassword
                            ? "Hide new password"
                            : "Show new password"
                        }
                        aria-pressed={showNewPassword}
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-blue-200 transition hover:text-[#D6B36A] focus:outline-none focus:ring-2 focus:ring-[#D6B36A]/30">
                        {showNewPassword ? (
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
                      htmlFor="confirm-password"
                      className="mb-2 block text-sm font-semibold text-blue-100">
                      Confirm new password
                    </label>

                    <div className="relative">
                      <input
                        id="confirm-password"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        required
                        minLength={8}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Enter your new password again"
                        className="w-full rounded-xl border border-[#355174] bg-[#142B49] px-4 py-3 pr-12 text-sm text-white outline-none transition placeholder:text-blue-200/50 focus:border-[#D6B36A] focus:ring-2 focus:ring-[#D6B36A]/20"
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
                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-blue-200 transition hover:text-[#D6B36A] focus:outline-none focus:ring-2 focus:ring-[#D6B36A]/30">
                        {showConfirmPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={resetLoading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6B36A] px-5 py-3 font-bold text-[#102442] transition hover:bg-[#E7C782] disabled:cursor-not-allowed disabled:opacity-60">
                    {resetLoading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <LockKeyhole className="h-4 w-4" />
                    )}
                    {resetLoading ? "Updating password..." : "Reset Password"}
                  </button>

                  <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                    <button
                      type="button"
                      disabled={resetLoading}
                      onClick={() => {
                        setResetError("");
                        setResetMessage("");
                        setResetStep("email");
                      }}
                      className="font-semibold text-blue-200 hover:text-white disabled:opacity-50">
                      Change email
                    </button>

                    <button
                      type="button"
                      disabled={resetLoading}
                      onClick={handleResendOtp}
                      className="font-semibold text-[#D6B36A] hover:text-[#E7C782] disabled:opacity-50">
                      Resend code
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: SUCCESS */}
              {resetStep === "success" && (
                <div className="space-y-5">
                  <div
                    role="status"
                    className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-5 text-emerald-200">
                    <CheckCircle2 className="mb-3 h-8 w-8" />
                    <h3 className="font-bold">Password changed!</h3>
                    <p className="mt-2 text-sm leading-relaxed">
                      Your password has been reset successfully. You can now
                      sign in using your new password.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closePasswordModal}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D6B36A] px-5 py-3 font-bold text-[#102442] transition hover:bg-[#E7C782]">
                    <ArrowLeft className="h-4 w-4" />
                    Back to Sign In
                  </button>
                </div>
              )}

              {resetStep !== "success" && (
                <div className="mt-6 border-t border-white/10 pt-4 text-center">
                  <button
                    type="button"
                    onClick={closePasswordModal}
                    disabled={resetLoading}
                    className="text-sm font-semibold text-blue-200 transition hover:text-white">
                    Back to Sign In
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AuthLayout>
  );
}
