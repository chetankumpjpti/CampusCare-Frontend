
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
  FileText,
  PlayCircle,
  CheckCircle,
  Search,
  Filter,
  CalendarDays,
  ArrowUpRight,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function FacultyComplaints() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // Authoritative assigned list (server-populated student and department).
  const loadAssignedComplaints = async () => {
    const response = await api.get("/complaints/faculty/assigned");
    setComplaints(response.data.complaints || []);
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const userResponse = await api.get("/auth/me");

      const currentUser =
        userResponse.data.user ||
        userResponse.data.data?.user ||
        userResponse.data.data ||
        userResponse.data;

      if (currentUser.role !== "faculty") {
        await denyAccessAndRedirect(router, currentUser, "faculty");
        return;
      }

      setUser(currentUser);

      await loadAssignedComplaints();
    } catch (error) {
      console.error("Faculty complaints error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
      } else {
        Swal.fire({
          icon: "error",
          title: "Unable to load complaints",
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
    Promise.resolve().then(fetchComplaints);
  }, []);

  // Update Complaint Status
  const updateStatus = async (
    complaintId,
    status,
    resolutionRemarks = ""
  ) => {
    try {
      setActionId(complaintId);

      const response = await api.patch(
        `/complaints/faculty/${complaintId}/status`,
        {
          status,
          ...(status === "resolved" && { resolutionRemarks }),
        }
      );

      // The status endpoint returns an unpopulated document, so merge only the
      // fields it owns. Spreading it wholesale would overwrite the populated
      // student and department objects held by the assigned-complaints list.
      const updatedComplaint = response.data.complaint || {};

      setComplaints((previous) =>
        previous.map((complaint) =>
          complaint._id === complaintId
            ? {
                ...complaint,
                status: updatedComplaint.status || status,
                resolutionRemarks:
                  updatedComplaint.resolutionRemarks ??
                  complaint.resolutionRemarks,
              }
            : complaint
        )
      );

      // Reconcile with the authoritative assigned list so the status badge,
      // remarks, actions and counters all come from server data.
      try {
        await loadAssignedComplaints();
      } catch (refreshError) {
        console.error(
          "Faculty complaints refresh after status update failed:",
          refreshError
        );
      }

      await Swal.fire({
        icon: "success",
        title:
          status === "resolved"
            ? "Complaint Resolved"
            : "Status Updated",
        text: response.data.message || "Complaint status updated.",
        timer: 1600,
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

  // Resolve Complaint With Remarks
  const resolveComplaint = async (complaintId) => {
    const result = await Swal.fire({
      title: "Resolve Complaint",
      text: "Please enter the resolution details before completing this complaint.",
      input: "textarea",
      inputLabel: "Resolution Remarks",
      inputPlaceholder: "Describe how the complaint was resolved...",
      inputAttributes: {
        maxlength: 1000,
        "aria-label": "Resolution remarks",
      },
      showCancelButton: true,
      confirmButtonText: "Submit & Resolve",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#059669",
      inputValidator: (value) => {
        if (!value || !value.trim()) {
          return "Please enter resolution remarks.";
        }

        if (value.trim().length > 1000) {
          return "Remarks cannot exceed 1000 characters.";
        }
      },
    });

    if (!result.isConfirmed) return;

    await updateStatus(
      complaintId,
      "resolved",
      result.value.trim()
    );
  };

  const firstName = user?.name?.split(" ")[0] || "Faculty";

  // Search and Filter
  const filteredComplaints = complaints.filter((complaint) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      complaint.title?.toLowerCase().includes(searchText) ||
      complaint.description?.toLowerCase().includes(searchText) ||
      complaint.category?.toLowerCase().includes(searchText) ||
      complaint.studentId?.name?.toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      complaint.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Statistics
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

  // Loading Screen
  if (loading) {
    return (
      <div className="flex min-h-[70vh] items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mt-4 text-sm text-slate-500">
            Loading Assigned Complaints...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-full bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl">
        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="relative z-10 max-w-xl">
            <p className="text-sm font-medium text-blue-100">
              Faculty Work Management
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Assigned Complaints
            </h1>

            <p className="mt-3 text-sm leading-6 text-blue-100">
              View your assigned campus complaints, manage their progress,
              and help resolve student issues.
            </p>

            <button
              onClick={fetchComplaints}
              disabled={loading}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-bold text-blue-800 hover:bg-blue-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh Complaints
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

                    <ArrowUpRight
                      size={18}
                      className="text-slate-300"
                    />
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

        {/* Complaint Records */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
              <div>
                <h2 className="font-bold text-slate-900">
                  Complaint Records
                </h2>

                <p className="mt-1 text-xs text-slate-500">
                  Search and filter your assigned complaints.
                </p>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <div className="relative">
                  <Search
                    size={17}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search complaints..."
                    className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 sm:w-64"
                  />
                </div>

                <div className="relative">
                  <Filter
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-8 text-sm outline-none focus:border-blue-500 sm:w-44"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="in_progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3 sm:px-6">
            <p className="text-xs font-medium text-slate-500">
              Showing {filteredComplaints.length} of {complaints.length} complaints
            </p>

            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
              {complaints.length} Total
            </span>
          </div>

          {filteredComplaints.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <FileText size={40} className="text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-800">
                {complaints.length === 0
                  ? "No assigned complaints"
                  : "No matching complaints"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-500">
                {complaints.length === 0
                  ? "New complaints assigned to you will appear here."
                  : "Try changing your search or status filter."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredComplaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="p-5 transition hover:bg-slate-50 sm:px-6"
                >
                  <div className="flex flex-col justify-between gap-5 xl:flex-row xl:items-start">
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

                      {/* Resolution Remarks */}
                      {complaint.status === "resolved" &&
                        complaint.resolutionRemarks && (
                          <div className="mt-4 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                            <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                              <CheckCircle2 size={17} />
                              Resolution Remarks
                            </div>

                            <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-emerald-800">
                              {complaint.resolutionRemarks}
                            </p>
                          </div>
                        )}

                      <div className="mt-4 grid grid-cols-1 gap-3 text-xs text-slate-500 sm:grid-cols-2 xl:grid-cols-3">
                        <span>
                          Category:{" "}
                          <strong className="capitalize text-slate-700">
                            {formatText(complaint.category)}
                          </strong>
                        </span>

                        <span>
                          Priority:{" "}
                          <strong className="capitalize text-slate-700">
                            {formatText(complaint.priority)}
                          </strong>
                        </span>

                        <span>
                          Student:{" "}
                          <strong className="text-slate-700">
                            {complaint.studentId?.name || "Student"}
                          </strong>
                        </span>

                        <span>
                          Department:{" "}
                          <strong className="text-slate-700">
                            {complaint.departmentId?.name || "N/A"}
                          </strong>
                        </span>

                        <span className="inline-flex items-center gap-1">
                          <CalendarDays size={14} />
                          Created:{" "}
                          <strong className="text-slate-700">
                            {complaint.createdAt
                              ? new Date(
                                  complaint.createdAt
                                ).toLocaleDateString("en-IN")
                              : "N/A"}
                          </strong>
                        </span>
                      </div>
                    </div>

                    {/* Complaint Actions */}
                    <div className="flex shrink-0 flex-wrap gap-2">
                      {complaint.status === "pending" && (
                        <button
                          onClick={() =>
                            updateStatus(
                              complaint._id,
                              "in_progress"
                            )
                          }
                          disabled={actionId === complaint._id}
                          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-violet-700 disabled:opacity-50"
                        >
                          <PlayCircle size={15} />

                          {actionId === complaint._id
                            ? "Updating..."
                            : "Start Work"}
                        </button>
                      )}

                      {complaint.status === "in_progress" && (
                        <button
                          onClick={() =>
                            resolveComplaint(complaint._id)
                          }
                          disabled={actionId === complaint._id}
                          className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                        >
                          <CheckCircle size={15} />

                          {actionId === complaint._id
                            ? "Updating..."
                            : "Mark Resolved"}
                        </button>
                      )}

                      {complaint.status === "resolved" && (
                        <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                          <CheckCircle2 size={15} />
                          Completed
                        </span>
                      )}

                      {complaint.status === "rejected" && (
                        <span className="inline-flex items-center gap-2 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-bold text-red-700">
                          <AlertCircle size={15} />
                          Rejected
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
