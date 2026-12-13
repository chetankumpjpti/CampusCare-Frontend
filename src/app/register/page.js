"use client";

import { useEffect, useState } from "react";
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
  User,
  Building2,
  BookOpen,
} from "lucide-react";
import api from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [collegeId, setCollegeId] = useState("");
  const [departmentId, setDepartmentId] = useState("");

  const [colleges, setColleges] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [collegesLoading, setCollegesLoading] = useState(true);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);

  const [loading, setLoading] = useState(false);

  // Fetch colleges on mount
  useEffect(() => {
    const fetchColleges = async () => {
      try {
        const response = await api.get("/auth/colleges");
        setColleges(response.data.colleges || []);
      } catch (error) {
        console.error("Colleges fetch error:", error);
        Swal.fire({
          icon: "error",
          title: "Unable to load colleges",
          text: "Please refresh the page and try again.",
          confirmButtonColor: "#1d4ed8",
        });
      } finally {
        setCollegesLoading(false);
      }
    };

    fetchColleges();
  }, []);

  // Fetch departments when college changes
  useEffect(() => {
    if (!collegeId) {
      Promise.resolve().then(() => {
        setDepartments([]);
        setDepartmentId("");
      });
      return;
    }

    const fetchDepartments = async () => {
      try {
        setDepartmentsLoading(true);
        setDepartmentId("");

        const response = await api.get(
          `/auth/colleges/${collegeId}/departments`
        );
        setDepartments(response.data.departments || []);
      } catch (error) {
        console.error("Departments fetch error:", error);
        setDepartments([]);
      } finally {
        setDepartmentsLoading(false);
      }
    };

    fetchDepartments();
  }, [collegeId]);

  const handleRegister = async (e) => {
    e.preventDefault();

    if (!name.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Name required",
        text: "Please enter your full name.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    if (!email.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Email required",
        text: "Please enter your email address.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    if (password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Password too short",
        text: "Password must be at least 8 characters.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    if (password !== confirmPassword) {
      Swal.fire({
        icon: "warning",
        title: "Passwords do not match",
        text: "Please make sure both passwords are identical.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    if (!collegeId) {
      Swal.fire({
        icon: "warning",
        title: "College required",
        text: "Please select your college.",
        confirmButtonColor: "#1d4ed8",
      });
      return;
    }

    try {
      setLoading(true);

      const payload = {
        name: name.trim(),
        email: email.trim(),
        password,
        collegeId,
      };

      if (departmentId) {
        payload.departmentId = departmentId;
      }

      await api.post("/auth/register", payload);

      await Swal.fire({
        icon: "success",
        title: "Registration successful!",
        text: "Your account has been created. Please sign in to continue.",
        confirmButtonColor: "#1d4ed8",
        confirmButtonText: "Go to Sign In",
      });

      router.push("/");
    } catch (error) {
      console.error("Registration error:", error);

      Swal.fire({
        icon: "error",
        title: "Registration failed",
        text:
          error.response?.data?.message ||
          "Unable to complete registration. Please try again.",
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
              Secure Student Portal
            </div>

            <h2 className="text-4xl font-bold leading-tight">
              Your campus,
              <br />
              your voice,
              <br />
              <span className="text-blue-300">your CampusCare.</span>
            </h2>

            <p className="mt-6 text-base leading-7 text-blue-100/80">
              Submit complaints, track their progress and stay connected
              with campus updates — all in one place.
            </p>
          </div>

          <p className="relative z-10 text-sm text-blue-200/70">
            © 2026 CampusCare AI. All rights reserved.
          </p>
        </section>

        {/* Registration Form */}
        <section className="flex items-center justify-center px-6 py-10 sm:px-12">
          <div className="w-full max-w-md">

            {/* Mobile logo */}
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
                Student Portal
              </p>

              <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                Create your account
              </h2>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                Register to access your campus dashboard and submit complaints.
              </p>
            </div>

            <form onSubmit={handleRegister} className="space-y-5">

              {/* Full Name */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Full Name
                </label>
                <div className="relative">
                  <User
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    autoComplete="name"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                </div>
              </div>

              {/* Email */}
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

              {/* Password */}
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
                    placeholder="At least 8 characters"
                    autoComplete="new-password"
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
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>
              </div>

              {/* Confirm Password */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Confirm Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={19}
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    autoComplete="new-password"
                    required
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-slate-700"
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={19} />
                    ) : (
                      <Eye size={19} />
                    )}
                  </button>
                </div>
                {confirmPassword && password !== confirmPassword && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    Passwords do not match.
                  </p>
                )}
              </div>

              {/* College */}
              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  College <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <Building2
                    size={19}
                    className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <select
                    value={collegeId}
                    onChange={(e) => setCollegeId(e.target.value)}
                    required
                    disabled={collegesLoading}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    <option value="">
                      {collegesLoading
                        ? "Loading colleges..."
                        : "Select your college"}
                    </option>
                    {colleges.map((college) => (
                      <option key={college._id} value={college._id}>
                        {college.name} ({college.code})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Department (optional, loads after college selected) */}
              {collegeId && (
                <div>
                  <label className="mb-2 block text-sm font-semibold text-slate-700">
                    Department{" "}
                    <span className="text-xs font-normal text-slate-400">
                      (optional)
                    </span>
                  </label>
                  <div className="relative">
                    <BookOpen
                      size={19}
                      className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={departmentId}
                      onChange={(e) => setDepartmentId(e.target.value)}
                      disabled={departmentsLoading}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm text-slate-800 outline-none transition focus:border-blue-600 focus:bg-white focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      <option value="">
                        {departmentsLoading
                          ? "Loading departments..."
                          : "Select your department"}
                      </option>
                      {departments.map((dept) => (
                        <option key={dept._id} value={dept._id}>
                          {dept.name} ({dept.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || collegesLoading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#174a91] py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/15 transition hover:bg-[#103b78] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Creating account..." : "Create Account"}
                {!loading && <ArrowRight size={18} />}
              </button>
            </form>

            {/* Sign-in link */}
            <p className="mt-7 text-center text-sm text-slate-500">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => router.push("/")}
                className="font-semibold text-blue-700 transition hover:text-blue-900 hover:underline"
              >
                Sign in
              </button>
            </p>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your information is securely protected.
            </div>

            <p className="mt-4 text-center text-xs text-slate-400">
              CampusCare AI · Smart Campus Management Platform
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
