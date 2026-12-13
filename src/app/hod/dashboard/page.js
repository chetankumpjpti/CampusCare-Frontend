
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  ClipboardList,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
  CalendarDays,
  Building2,
  FileText,
} from "lucide-react";

import api, { isAuthError } from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function HODDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [department, setDepartment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const verifyHOD = async () => {
    try {
      const response = await api.get("/auth/me");

      const currentUser =
        response.data.user ||
        response.data.data?.user ||
        response.data.data ||
        response.data;

      if (currentUser.role !== "hod") {
        await denyAccessAndRedirect(router, currentUser, "hod");
        return;
      }

      setUser(currentUser);
      await fetchDashboardData();
    } catch (error) {
      console.error("HOD authentication error:", error);

      // Only a real authentication/authorisation failure signs the user out. A
      // network or server error must not bounce the user back to the login page.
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

      if (isConfirmed) verifyHOD();
    }
  };

  useEffect(() => {
    verifyHOD();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const response = await api.get("/complaints/hod/department");

      setDepartment(response.data.department || null);
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("HOD dashboard error:", error);

      Swal.fire({
        icon: "error",
        title: "Dashboard Loading Failed",
        text:
          error.response?.data?.message ||
          "Unable to load department information.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replace("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700";
      case "in_progress":
        return "bg-blue-50 text-blue-700";
      case "resolved":
        return "bg-emerald-50 text-emerald-700";
      case "rejected":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const statCards = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
      description: "Department complaints",
    },
    {
      title: "Pending",
      value: complaints.filter((c) => c.status === "pending").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Waiting for review",
    },
    {
      title: "In Progress",
      value: complaints.filter((c) => c.status === "in_progress").length,
      icon: RefreshCw,
      color: "bg-blue-50 text-blue-600",
      description: "Currently being handled",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Successfully resolved",
    },
    {
      title: "Urgent",
      value: complaints.filter((c) => c.priority === "urgent").length,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
      description: "Needs immediate attention",
    },
  ];

  if (loading && !user) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-sm text-slate-500">
            Loading HOD Dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.name?.split(" ")[0] || "HOD";

  return (
    <div className="mx-auto max-w-7xl">

      {/* Welcome Section */}
      <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-medium text-indigo-100">
              Head of Department Portal
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Welcome Back, {firstName}!
            </h1>

            <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
              Monitor department complaints, track resolution progress,
              and manage faculty activities from one place.
            </p>
          </div>

          <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
            <GraduationCap size={36} />
          </div>
        </div>
      </section>

      {/* Department Information */}
      <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <Building2 size={23} />
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Your Department
            </p>

            <h2 className="mt-1 text-lg font-bold text-slate-900">
              {department?.name || "Department not available"}
            </h2>

            <p className="text-xs text-slate-500">
              Department Code: {department?.code || "N/A"}
            </p>
          </div>
        </div>
      </section>

      {/* Page Heading */}
      <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-xl font-bold text-slate-900">
            Department Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Here&apos;s what&apos;s happening in your department.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CalendarDays size={16} />

            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "long",
              year: "numeric",
            })}
          </div>

          <button
            onClick={fetchDashboardData}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
            title="Refresh dashboard"
          >
            <RefreshCw
              size={15}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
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

      {/* Recent Complaints */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
          <div>
            <h3 className="font-bold text-slate-900">
              Recent Department Complaints
            </h3>

            <p className="mt-1 text-xs text-slate-400">
              Latest complaints submitted in your department
            </p>
          </div>

          <button
            onClick={() => router.push("/hod/complaints")}
            className="flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
          >
            View All
            <ClipboardList size={16} />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                <th className="px-6 py-4">Complaint</th>
                <th className="px-6 py-4">Student</th>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="4" className="py-12 text-center">
                    Loading complaints...
                  </td>
                </tr>
              ) : complaints.length === 0 ? (
                <tr>
                  <td
                    colSpan="4"
                    className="py-12 text-center text-sm text-slate-400"
                  >
                    <FileText
                      size={32}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    No department complaints submitted yet.
                  </td>
                </tr>
              ) : (
                complaints.slice(0, 5).map((complaint) => (
                  <tr
                    key={complaint._id}
                    className="transition hover:bg-slate-50"
                  >
                    <td className="px-6 py-5">
                      <p className="max-w-xs truncate text-sm font-semibold text-slate-800">
                        {complaint.title}
                      </p>

                      <p className="mt-1 text-xs capitalize text-slate-400">
                        {complaint.category}
                      </p>
                    </td>

                    <td className="px-6 py-5">
                      <p className="text-sm font-medium text-slate-700">
                        {complaint.studentId?.name || "Student"}
                      </p>
                    </td>

                    <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                      {complaint.createdAt
                        ? new Date(
                            complaint.createdAt
                          ).toLocaleDateString("en-IN")
                        : "N/A"}
                    </td>

                    <td className="px-6 py-5">
                      <span
                        className={`inline-flex whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${getStatusStyle(
                          complaint.status
                        )}`}
                      >
                        {formatStatus(complaint.status)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
        <p>© 2026 CampusCare AI. All rights reserved.</p>
        <p>Smart Campus Management Platform</p>
      </footer>
    </div>
  );
}
