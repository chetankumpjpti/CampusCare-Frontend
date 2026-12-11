
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  ClipboardList,
  Clock,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  ArrowUpRight,
  FileText,
  PlayCircle,
  CheckCircle,
} from "lucide-react";

import api from "@/lib/api";

export default function FacultyDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);

  const fetchDashboard = async () => {
    try {
      setLoading(true);

      const userResponse = await api.get("/auth/me");

      const currentUser =
        userResponse.data.user ||
        userResponse.data.data?.user ||
        userResponse.data.data ||
        userResponse.data;

      if (currentUser.role !== "faculty") {
        await Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "This dashboard is only for Faculty.",
        });

        router.replace("/");
        return;
      }

      setUser(currentUser);

      const response = await api.get("/complaints/faculty/assigned");

      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("Faculty dashboard error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
      } else {
        Swal.fire({
          icon: "error",
          title: "Unable to load dashboard",
          text:
            error.response?.data?.message ||
            "Please refresh the page and try again.",
        });
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const updateStatus = async (complaintId, status) => {
    let resolutionRemarks = "";

    if (status === "resolved") {
      const result = await Swal.fire({
        title: "Resolution Remarks",
        text: "Please explain how the complaint was resolved.",
        input: "textarea",
        inputLabel: "Resolution Remarks",
        inputPlaceholder: "Enter resolution details here...",
        inputAttributes: {
          "aria-label": "Resolution Remarks",
          rows: 5,
        },
        showCancelButton: true,
        confirmButtonText: "Submit & Resolve",
        cancelButtonText: "Cancel",
        confirmButtonColor: "#059669",
        inputValidator: (value) => {
          if (!value || !value.trim()) {
            return "Resolution remarks are required.";
          }
        },
      });

      if (!result.isConfirmed) return;

      resolutionRemarks = result.value.trim();
    }

    try {
      setActionId(complaintId);

      const payload = { status };

      if (status === "resolved") {
        payload.resolutionRemarks = resolutionRemarks;
      }

      const response = await api.patch(
        `/complaints/faculty/${complaintId}/status`,
        payload
      );

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint._id === complaintId
            ? { ...complaint, ...response.data.complaint }
            : complaint
        )
      );

      await Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: response.data.message || "Complaint status updated.",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (error) {
      console.error("Complaint status update error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update complaint status.",
      });
    } finally {
      setActionId(null);
    }
  };

  const stats = [
    {
      title: "Total Assigned",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending",
      value: complaints.filter((c) => c.status === "pending").length,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: complaints.filter((c) => c.status === "in_progress").length,
      icon: AlertCircle,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  const statusStyle = (status) => {
    switch (status) {
      case "resolved":
        return "bg-emerald-50 text-emerald-700";
      case "in_progress":
        return "bg-violet-50 text-violet-700";
      case "rejected":
        return "bg-red-50 text-red-700";
      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const formatText = (value) =>
    value?.replaceAll("_", " ") || "Not available";

  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading Faculty Dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.name?.split(" ")[0] || "Faculty";

  return (
    <div className="min-h-full bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Section */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="relative z-10 max-w-xl">
            <p className="text-sm font-medium text-blue-100">
              Welcome to Faculty Portal
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Hello, {firstName}! 👋
            </h1>

            <p className="mt-3 text-sm leading-6 text-blue-100">
              Manage your assigned campus complaints, update their progress,
              and help resolve student issues.
            </p>

            <button
              onClick={fetchDashboard}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-800 hover:bg-blue-50"
            >
              <RefreshCw size={16} />
              Refresh Dashboard
            </button>
          </div>

          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        </section>

        {/* Work Overview */}
        <section className="mt-8">
          <h2 className="text-lg font-bold text-slate-900">
            Work Overview
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Summary of complaints assigned to you.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${item.color}`}>
                      <Icon size={21} />
                    </div>

                    <ArrowUpRight size={18} className="text-slate-300" />
                  </div>

                  <p className="mt-5 text-sm font-medium text-slate-500">
                    {item.title}
                  </p>

                  <h3 className="mt-1 text-3xl font-bold text-slate-900">
                    {item.value}
                  </h3>
                </div>
              );
            })}
          </div>
        </section>

        {/* Assigned Complaints */}
        <section
          id="assigned-complaints"
          className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
            <div>
              <h2 className="font-bold text-slate-900">
                Assigned Complaints
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Complaints assigned to your account
              </p>
            </div>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {complaints.length} Total
            </span>
          </div>

          {complaints.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <FileText size={38} className="text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-800">
                No assigned complaints
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                New complaints assigned to you will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {complaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="p-5 transition hover:bg-slate-50 sm:px-6"
                >
                  <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          {complaint.title}
                        </h3>

                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${statusStyle(
                            complaint.status
                          )}`}
                        >
                          {formatText(complaint.status)}
                        </span>
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                        {complaint.description}
                      </p>

                      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span>
                          Category:{" "}
                          <strong className="capitalize">
                            {formatText(complaint.category)}
                          </strong>
                        </span>

                        <span>
                          Priority:{" "}
                          <strong className="capitalize">
                            {formatText(complaint.priority)}
                          </strong>
                        </span>

                        <span>
                          Student:{" "}
                          <strong>
                            {complaint.studentId?.name || "Student"}
                          </strong>
                        </span>

                        <span>
                          Department:{" "}
                          <strong>
                            {complaint.departmentId?.name || "N/A"}
                          </strong>
                        </span>

                        <span>
                          Created:{" "}
                          <strong>
                            {new Date(
                              complaint.createdAt
                            ).toLocaleDateString("en-IN")}
                          </strong>
                        </span>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-wrap gap-2">
                      {complaint.status === "pending" && (
                        <button
                          onClick={() =>
                            updateStatus(complaint._id, "in_progress")
                          }
                          disabled={actionId === complaint._id}
                          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
                        >
                          <PlayCircle size={15} />
                          Start Work
                        </button>
                      )}

                      {complaint.status === "in_progress" && (
                        <button
                          onClick={() =>
                            updateStatus(complaint._id, "resolved")
                          }
                          disabled={actionId === complaint._id}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle size={15} />
                          Mark Resolved
                        </button>
                      )}

                      {complaint.status === "resolved" && (
                        <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 size={15} />
                          Completed
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <footer className="py-8 text-center text-xs text-slate-400">
          © 2026 CampusCare AI. Faculty Portal.
        </footer>
      </div>
    </div>
  );
}
