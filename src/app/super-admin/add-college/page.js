
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  Building2,
  Save,
  ArrowLeft,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

const emptyForm = {
  name: "",
  code: "",
  email: "",
  phone: "",
  address: "",
};

export default function AddCollegePage() {
  const router = useRouter();

  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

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
          await denyAccessAndRedirect(
            router,
            user,
            "platform_super_admin"
          );
          return;
        }
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    verifyAdmin();
  }, [router]);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (saving) return;

    try {
      setSaving(true);

      await api.post("/colleges", form);

      await Swal.fire({
        icon: "success",
        title: "College Registered!",
        text: "College has been successfully registered.",
        confirmButtonColor: "#4f46e5",
      });

      setForm(emptyForm);
      router.push("/super-admin/colleges");
    } catch (error) {
      console.error("College registration error:", error);

      Swal.fire({
        icon: "error",
        title: "Registration Failed",
        text:
          error.response?.data?.message ||
          "Unable to register college. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50";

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

      {/* Back Button */}
      <button
        onClick={() => router.push("/super-admin")}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to Dashboard
      </button>

      {/* Form Card */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Form Header */}
        <div className="border-b border-slate-100 bg-gradient-to-r from-indigo-600 to-violet-500 px-6 py-7 text-white sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
              <Building2 size={25} />
            </div>

            <div>
              <h1 className="text-xl font-bold">
                Register New College
              </h1>

              <p className="mt-1 text-sm text-indigo-100">
                Enter the college details below
              </p>
            </div>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">

            {/* College Name */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                College Name *
              </label>

              <input
                type="text"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Enter college name"
                className={inputClass}
                required
              />
            </div>

            {/* College Code */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                College Code *
              </label>

              <input
                type="text"
                name="code"
                value={form.code}
                onChange={handleChange}
                placeholder="Enter unique college code"
                className={inputClass}
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Email Address *
              </label>

              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="college@example.com"
                className={inputClass}
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="text-sm font-semibold text-slate-700">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className={inputClass}
              />
            </div>

            {/* Address */}
            <div className="sm:col-span-2">
              <label className="text-sm font-semibold text-slate-700">
                College Address
              </label>

              <textarea
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Enter complete college address"
                rows={4}
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="mt-8 flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => router.push("/super-admin")}
              className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Save size={18} />
              {saving ? "Registering..." : "Register College"}
            </button>
          </div>
        </form>
      </section>

      {/* Footer */}
      <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
        <p>© 2026 CampusCare AI. All rights reserved.</p>
        <p>Platform Super Administration</p>
      </footer>
    </div>
  );
}
