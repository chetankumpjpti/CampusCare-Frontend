
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ShieldCheck,
  ArrowRight,
} from "lucide-react";
import api from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password) {
      Swal.fire({
        icon: "warning",
        title: "Missing information",
        text: "Please enter your email and password.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    try {
      setLoading(true);

      const response = await api.post("/auth/login", {
        email: email.trim(),
        password,
      });

      const user = response.data.user;

      if (!user || !user.role) {
        throw new Error("Invalid login response. User role not found.");
      }

      await Swal.fire({
        icon: "success",
        title: "Login successful!",
        text: `Welcome back, ${user.name}.`,
        confirmButtonColor: "#1d4ed8",
      });

      // Role-based dashboard routing
      if (user.role === "student") {
        router.push("/dashboard");
      } else if (user.role === "faculty") {
        router.push("/faculty/dashboard");
      } else if (user.role === "hod") {
        router.push("/hod/dashboard");
      } else if (user.role === "college_admin") {
        router.push("/admin");
      } else if (user.role === "platform_super_admin") {
        router.push("/super-admin");
      } else if (user.role === "auditor") {
        router.push("/auditor");
      } else {
        await Swal.fire({
          icon: "warning",
          title: "Access denied",
          text: "Your account role is not recognized.",
          confirmButtonColor: "#1d4ed8",
        });
      }
    } catch (error) {
      console.error("Login error:", error);

      Swal.fire({
        icon: "error",
        title: "Login failed",
        text:
          error.response?.data?.message ||
          error.message ||
          "Unable to connect to the server. Please try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#f3f6fc] p-4 sm:p-6">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-[0_20px_70px_rgba(15,23,42,0.10)] lg:grid-cols-2">

        {/* Left Branding Section */}
        <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#102b55] p-12 text-white lg:flex">
          <div className="absolute -right-24 -top-24 h-80 w-80 rounded-full border border-white/10" />
          <div className="absolute -bottom-32 -left-24 h-96 w-96 rounded-full border border-white/10" />

          <div className="relative z-10 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white text-[#102b55]">
              <GraduationCap size={28} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-wide">
                CampusCare AI
              </h1>
              <p className="text-xs text-blue-200">
                SMART CAMPUS MANAGEMENT
              </p>
            </div>
          </div>

          <div className="relative z-10 max-w-md">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-blue-100">
              <ShieldCheck size={16} />
              Secure Campus Platform
            </div>

            <h2 className="text-4xl font-bold leading-tight">
              A better campus
              <br />
              starts with
              <br />
              <span className="text-blue-300">better care.</span>
            </h2>

            <p className="mt-6 text-base leading-7 text-blue-100/80">
              One platform to manage campus concerns, track complaints and
              create a better experience for everyone.
            </p>
          </div>

          <p className="relative z-10 text-sm text-blue-200/70">
            © 2026 CampusCare AI. All rights reserved.
          </p>
        </section>

        {/* Login Form */}
        <section className="flex items-center justify-center px-6 py-12 sm:px-12">
          <div className="w-full max-w-md">

            <div className="mb-9 lg:hidden">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102b55] text-white">
                  <GraduationCap size={25} />
                </div>
                <h1 className="text-xl font-bold text-slate-800">
                  CampusCare AI
                </h1>
              </div>
            </div>

            <div className="mb-8">
              <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-blue-700">
                Welcome Back
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Sign in to your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Enter your credentials to access your campus dashboard.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <div className="relative">
                  <Mail
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your email"
                    autoComplete="email"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Password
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
                    placeholder="Enter your password"
                    autoComplete="current-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174a91] py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#103b78] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your account is protected with secure authentication.
            </div>

            <p className="mt-5 text-center text-sm text-slate-500">
              New student?{" "}
              <button
                type="button"
                onClick={() => router.push("/register")}
                className="font-semibold text-blue-700 transition hover:text-blue-900 hover:underline"
              >
                Create an account
              </button>
            </p>

            <p className="mt-5 text-center text-xs text-slate-400">
              CampusCare AI · Smart Campus Management Platform
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
