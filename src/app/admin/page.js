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
  ArrowRight,
  TrendingUp,
  CalendarDays,
  Users
} from "lucide-react";

import api, { isAuthError } from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";
import { complaintService } from "@/services/complaintService";

export default function AdminDashboard() {
  const router = useRouter();

  const [admin, setAdmin] = useState(null);
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    urgent: 0,
  });

  const [recentComplaints, setRecentComplaints] = useState([]);
  const [loading, setLoading] = useState(true);

  const verifyAdmin = async () => {
    try {
      const response = await api.get("/auth/me");
      const user = response.data.user;

      if (user.role !== "college_admin") {
        await denyAccessAndRedirect(router, user, "college_admin");
        return;
      }

      setAdmin(user);
      await fetchDashboardData();
    } catch (error) {
      console.error("Admin verification error:", error);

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

      if (isConfirmed) verifyAdmin();
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const [statsResponse, complaintsResponse] = await Promise.all([
        complaintService.getComplaintStats(),
        complaintService.getAllComplaints({
          page: 1,
          limit: 5,
        }),
      ]);

      setStats(
        statsResponse.stats || {
          totalComplaints: 0,
          pending: 0,
          inProgress: 0,
          resolved: 0,
          rejected: 0,
          urgent: 0,
        }
      );

      setRecentComplaints(complaintsResponse.complaints || []);
    } catch (error) {
      console.error("Dashboard data error:", error);

      Swal.fire({
        icon: "error",
        title: "Dashboard Loading Failed",
        text:
          error.response?.data?.message ||
          "Unable to load dashboard information.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    verifyAdmin();
  }, []);

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
      value: stats.totalComplaints,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
      description: "All submitted complaints",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      description: "Waiting for review",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: RefreshCw,
      color: "bg-blue-50 text-blue-600",
      description: "Currently being handled",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      description: "Successfully resolved",
    },
    {
      title: "Urgent",
      value: stats.urgent,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
      description: "High attention required",
    },
  ];

  const statusItems = [
    {
      label: "Pending",
      value: stats.pending,
      color: "bg-amber-500",
      textColor: "text-amber-600",
    },
    {
      label: "In Progress",
      value: stats.inProgress,
      color: "bg-blue-500",
      textColor: "text-blue-600",
    },
    {
      label: "Resolved",
      value: stats.resolved,
      color: "bg-emerald-500",
      textColor: "text-emerald-600",
    },
    {
      label: "Rejected",
      value: stats.rejected,
      color: "bg-red-500",
      textColor: "text-red-600",
    },
  ];

  const totalForChart =
    stats.totalComplaints ||
    statusItems.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl p-5 sm:p-8">
        {/* Welcome Section */}
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-indigo-100">
                Welcome Back
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                {admin?.name || "Administrator"}!
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                Monitor campus complaints, track their progress, and manage
                student concerns from one place.
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <GraduationCap size={36} />
            </div>
          </div>
        </section>

        {/* Page Heading */}
        <div className="mb-6 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Campus Overview
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Here&apos;s what&apos;s happening with your campus complaints.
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
              className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
              title="Refresh dashboard"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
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
                  {loading ? "—" : item.value ?? 0}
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
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-slate-900">
                  Complaint Status Overview
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Current distribution of complaints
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
            ) : (
              <>
                <div className="mb-7 flex h-4 overflow-hidden rounded-full bg-slate-100">
                  {statusItems.map((item) => (
                    <div
                      key={item.label}
                      className={`${item.color} transition-all duration-500`}
                      style={{
                        width:
                          totalForChart > 0
                            ? `${(item.value / totalForChart) * 100}%`
                            : "0%",
                      }}
                      title={`${item.label}: ${item.value}`}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-5 sm:grid-cols-4">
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
                        {item.value ?? 0}
                      </p>
                    </div>
                  ))}
                </div>
              </>
            )}
          </section>

          {/* Quick Actions */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="font-bold text-slate-900">Quick Actions</h3>

            <p className="mt-1 text-xs text-slate-400">
              Manage your campus efficiently
            </p>

            <div className="mt-6 space-y-3">
              <button
                onClick={() => router.push("/admin/complaints")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-100 text-indigo-600">
                    <ClipboardList size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Manage Complaints
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Review and update
                    </p>
                  </div>
                </div>

                <ArrowRight size={17} className="text-slate-400" />
              </button>

              <button
                onClick={() => router.push("/admin/students")}
                className="flex w-full items-center justify-between rounded-xl border border-slate-200 p-4 text-left transition hover:border-indigo-200 hover:bg-indigo-50"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-100 text-blue-600">
                    <Users size={19} />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-slate-800">
                      Student Management
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      View student records
                    </p>
                  </div>
                </div>

                <ArrowRight size={17} className="text-slate-400" />
              </button>
            </div>
          </section>
        </div>

        {/* Recent Complaints */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">Recent Complaints</h3>
              <p className="mt-1 text-xs text-slate-400">
                Latest complaints submitted by students
              </p>
            </div>

            <button
              onClick={() => router.push("/admin/complaints")}
              className="flex items-center gap-2 text-sm font-semibold text-indigo-600 transition hover:text-indigo-800"
            >
              View All
              <ArrowRight size={16} />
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
                      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                      <p className="mt-3 text-sm text-slate-400">
                        Loading complaints...
                      </p>
                    </td>
                  </tr>
                ) : recentComplaints.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-12 text-center text-sm text-slate-400"
                    >
                      No complaints submitted yet.
                    </td>
                  </tr>
                ) : (
                  recentComplaints.map((complaint) => (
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
                          {complaint.studentId?.name || "Unknown"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {complaint.studentId?.email || "N/A"}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                        {formatDate(complaint.createdAt)}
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
      </main>
    </div>
  );
}