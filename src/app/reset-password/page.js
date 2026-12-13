
"use client";

import { Suspense, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";
import {
  GraduationCap,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import api from "@/lib/api";

// The token arrives in the link that /auth/forgot-password emails. Reading it
// with useSearchParams keeps the page a plain client component; the Suspense
// boundary is required for a prerendered route.
function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = (searchParams.get("token") || "").trim();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Password too short",
        text: "Your new password must be at least 8 characters.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        icon: "warning",
        title: "Passwords do not match",
        text: "Please re-enter the same password in both fields.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    try {
      setLoading(true);

      await api.post("/auth/reset-password", { token, password });

      await Swal.fire({
        icon: "success",
        title: "Password updated",
        text: "You can now sign in with your new password.",
        confirmButtonColor: "#1d4ed8",
      });

      router.push("/");
    } catch (error) {
      await Swal.fire({
        icon: "error",
        title: "Could not reset password",
        text:
          error.response?.data?.message ||
          "Please request a new reset link and try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setLoading(false);
    }
  };

  const passwordFieldClass =
    "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100";

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f6fc] p-4 sm:p-6">
      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white p-8 shadow-[0_20px_70px_rgba(15,23,42,0.10)] sm:p-10">
        <div className="mb-8 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102b55] text-white">
            <GraduationCap size={25} />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-800">CampusCare AI</h1>
            <p className="text-xs text-slate-400">
              SMART CAMPUS MANAGEMENT
            </p>
          </div>
        </div>

        {!token ? (
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900">
              Reset link is incomplete
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              This page needs a valid reset link. Request a new one from the
              sign-in page and open the link from the email.
            </p>

            <button
              type="button"
              onClick={() => router.push("/")}
              className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#174a91] py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#103b78]"
            >
              Back to sign in
              <ArrowRight size={18} />
            </button>
          </div>
        ) : (
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700">
              Almost there
            </p>

            <h2 className="text-3xl font-bold tracking-tight text-slate-900">
              Choose a new password
            </h2>

            <p className="mt-3 text-sm leading-6 text-slate-500">
              Use at least 8 characters. This link works once and expires 15
              minutes after it was requested.
            </p>

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your new password"
                    autoComplete="new-password"
                    required
                    className={passwordFieldClass}
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm New Password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type={showPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your new password"
                    autoComplete="new-password"
                    required
                    className={passwordFieldClass}
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174a91] py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#103b78] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Updating password..." : "Update Password"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your reset link is single-use and expires automatically.
            </div>
          </div>
        )}
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#f3f6fc] p-4 text-sm text-slate-500">
          Loading...
        </main>
      }
    >
      <ResetPasswordForm />
    </Suspense>
  );
}
