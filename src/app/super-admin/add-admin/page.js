
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  Save,
  ArrowLeft,
  ShieldCheck,
  UserPlus,
  Eye,
  EyeOff,
} from "lucide-react";

import api from "@/lib/api";

const initialForm = {
  name: "",
  email: "",
  password: "",
  collegeId: "",
};

export default function AddAdminPage() {
  const router = useRouter();

  const [form, setForm] = useState(initialForm);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");

        const user =
          response.data.user ||
          response.data.data?.user ||
          response.data.data ||
          response.data;

        if (user?.role !== "platform_super_admin") {
          await Swal.fire(
            "Access Denied",
            "Only Platform Super Admin can access this page.",
            "error"
          );

          router.replace("/dashboard");
          return;
        }

        await fetchColleges();
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [router]);

  const fetchColleges = async () => {
    try {
      const response = await api.get("/colleges");
      setColleges(response.data.colleges || []);
    } catch (error) {
      console.error("Fetch colleges error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to load colleges.",
        "error"
      );
    }
  };

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.password ||
      !form.collegeId
    ) {
      Swal.fire("Required", "Please fill all fields.", "warning");
      return;
    }

    if (form.password.length < 8) {
      Swal.fire(
        "Weak Password",
        "Password must contain at least 8 characters.",
        "warning"
      );
      return;
    }

    try {
      setSubmitting(true);

      await api.post("/admins", {
        name: form.name.trim(),
        email: form.email.trim(),
        password: form.password,
        collegeId: form.collegeId,
      });

      await Swal.fire(
        "Success!",
        "College Admin created successfully.",
        "success"
      );

      router.push("/super-admin/admins");
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to create admin.",
        "error"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <p className="text-sm font-medium text-slate-500">
          Loading...
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl">

      {/* Welcome Banner */}
      <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-100">
              Admin Management
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Create New Admin
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
              Add a college administrator and assign them to a
              registered college in CampusCare AI.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <UserPlus size={36} />
          </div>
        </div>
      </section>

      {/* Form */}
      <div className="mx-auto max-w-7xl">
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-7 flex items-center gap-3 border-b border-slate-100 pb-5">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <ShieldCheck size={22} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Admin Information
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Enter the administrator account details
              </p>
            </div>
          </div>

          <div className="space-y-5">

            {/* Name */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter admin full name"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="admin@example.com"
                required
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Password
              </label>

              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  placeholder="Minimum 8 characters"
                  minLength={8}
                  required
                  className="w-full rounded-xl border border-slate-300 px-4 py-3 pr-12 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowPassword((previous) => !previous)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-indigo-600"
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

              <p className="mt-2 text-xs text-slate-400">
                Password must contain at least 8 characters.
              </p>
            </div>

            {/* College */}
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-700">
                Select College
              </label>

              <select
                name="collegeId"
                value={form.collegeId}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">Choose a college</option>

                {colleges.map((college) => (
                  <option key={college._id} value={college._id}>
                    {college.name} ({college.code})
                  </option>
                ))}
              </select>

              {colleges.length === 0 && (
                <p className="mt-2 text-xs text-red-500">
                  No colleges available. Please create a college first.
                </p>
              )}
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => router.push("/super-admin/admins")}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <ArrowLeft size={17} />
              Cancel
            </button>

            <button
              type="submit"
              disabled={submitting || colleges.length === 0}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {submitting ? "Creating..." : "Create Admin"}
            </button>
          </div>
        </form>
      </div>

      {/* Footer */}
      <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
        <p>© 2026 CampusCare AI. All rights reserved.</p>
        <p>Platform Super Administration</p>
      </footer>
    </div>
  );
}
