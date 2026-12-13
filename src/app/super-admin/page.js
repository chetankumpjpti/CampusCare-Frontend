
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  TrendingUp,
  CalendarDays,
  Users,
  PlusCircle,
} from "lucide-react";

import api, { isAuthError } from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function SuperAdminDashboard() {
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch Colleges
  const fetchColleges = async () => {
    try {
      setLoading(true);

      const response = await api.get("/colleges");

      setColleges(response.data.colleges || []);
    } catch (error) {
      console.error("Fetch colleges error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to load colleges.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  // Verify Super Admin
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

        setAdmin(user);
        await fetchColleges();
      } catch (error) {
        console.error("Admin verification error:", error);

        // Only a real authentication/authorisation failure signs the user out.
        // A network or server error must not bounce the user to the login page.
        if (isAuthError(error)) {
          router.replace("/");
          return;
        }

        setLoading(false);

        const { isConfirmed } = await Swal.fire({
          icon: "error",
          title: "Unable to load dashboard",
          text: "You are still signed in. Please check your connection and try again.",
          confirmButtonText: "Retry",
          confirmButtonColor: "#4f46e5",
        });

        if (isConfirmed) verifyAdmin();
      }
    };

    verifyAdmin();
  }, []);

  // College Statistics
  const activeCount = colleges.filter(
    (college) => college.status === "active"
  ).length;

  const inactiveCount = colleges.filter(
    (college) => college.status === "inactive"
  ).length;

  const suspendedCount = colleges.filter(
    (college) => college.status === "suspended"
  ).length;

  const statusItems = [
    {
      label: "Active",
      value: activeCount,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
    },
    {
      label: "Inactive",
      value: inactiveCount,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      label: "Suspended",
      value: suspendedCount,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
  ];

  const statCards = [
    {
      title: "Total Colleges",
      value: colleges.length,
      icon: Building2,
      color: "bg-indigo-50 text-indigo-600",
      description: "All registered colleges",
    },
    {
      title: "Active Colleges",
      value: activeCount,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Currently operational",
    },
    {
      title: "Inactive Colleges",
      value: inactiveCount,
      icon: XCircle,
      color: "bg-amber-50 text-amber-600",
      description: "Currently inactive",
    },
    {
      title: "Suspended Colleges",
      value: suspendedCount,
      icon: Clock,
      color: "bg-red-50 text-red-600",
      description: "Require attention",
    },
  ];

  return (
    <div className="mx-auto max-w-7xl">

      {/* Welcome Section */}
      <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-100">
              Welcome Back
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              {admin?.name || "Super Administrator"}!
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
              Manage colleges, monitor platform activity, and oversee
              your entire CampusCare AI ecosystem from one place.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <Building2 size={36} />
          </div>
        </div>
      </section>

      {/* Platform Overview */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Platform Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what&apos;s happening across your registered colleges.
          </p>
        </div>

        <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
          <CalendarDays size={16} />

          {new Date().toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((item) => {
          const Icon = item.icon;

          return (
            <div
              key={item.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={21} />
                </div>

                <TrendingUp size={17} className="text-slate-300" />
              </div>

              <h3 className="mt-5 text-3xl font-bold text-slate-900">
                {loading ? "—" : item.value}
              </h3>

              <p className="mt-1 text-sm font-semibold text-slate-700">
                {item.title}
              </p>

              <p className="mt-1 text-xs text-slate-400">
                {item.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Analytics and Quick Actions */}
      <div className="mb-8 grid grid-cols-1 gap-6 xl:grid-cols-3">

        {/* College Status */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                College Status Overview
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Current distribution of registered colleges
              </p>
            </div>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <TrendingUp size={20} />
            </div>
          </div>

          {loading ? (
            <div className="py-12 text-center text-sm text-slate-400">
              Loading analytics...
            </div>
          ) : colleges.length === 0 ? (
            <div className="py-12 text-center text-sm text-slate-400">
              No college data available yet.
            </div>
          ) : (
            <>
              <div className="mb-7 flex h-4 overflow-hidden rounded-full bg-slate-100">
                {statusItems.map((item) => (
                  <div
                    key={item.label}
                    className={`${item.color} transition-all duration-500`}
                    style={{
                      width: `${(item.value / colleges.length) * 100}%`,
                    }}
                    title={`${item.label}: ${item.value}`}
                  />
                ))}
              </div>

              <div className="grid grid-cols-3 gap-5">
                {statusItems.map((item) => (
                  <div key={item.label}>
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                      />

                      <span className="text-xs text-slate-500">
                        {item.label}
                      </span>
                    </div>

                    <p
                      className={`mt-2 text-2xl font-bold ${item.textColor}`}
                    >
                      {item.value}
                    </p>
                  </div>
                ))}
              </div>
            </>
          )}
        </section>

        {/* Quick Actions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">
            Quick Actions
          </h3>

          <p className="mt-1 text-xs text-slate-400">
            Manage your platform efficiently
          </p>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => router.push("/super-admin/add-college")}
              className="flex w-full items-center rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                  <PlusCircle size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Register College
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Add a new college
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => router.push("/super-admin/colleges")}
              className="flex w-full items-center rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                  <Building2 size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    College Management
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    View registered colleges
                  </p>
                </div>
              </div>
            </button>

            <button
              onClick={() => router.push("/super-admin/admins")}
              className="flex w-full items-center rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
                  <Users size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    Admin Management
                  </p>

                  <p className="mt-1 text-xs text-slate-400">
                    Manage College Admins
                  </p>
                </div>
              </div>
            </button>
          </div>
        </section>
      </div>

      {/* Footer */}
      <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
        <p>© 2026 CampusCare AI. All rights reserved.</p>
        <p>Platform Super Administration</p>
      </footer>
    </div>
  );
}
