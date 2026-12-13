
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  ClipboardList,
  Search,
  RefreshCw,
  Clock,
  CheckCircle2,
  AlertCircle,
  Filter,
  ChevronLeft,
  ChevronRight,
  UserPlus,
  Eye,
  X,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";
import { complaintService } from "@/services/complaintService";

const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

const priorityOptions = [
  { value: "low", label: "Low" },
  { value: "medium", label: "Medium" },
  { value: "high", label: "High" },
  { value: "urgent", label: "Urgent" },
];

// Small read-only field wrapper used by the complaint details modal.
function DetailItem({ label, children }) {
  return (
    <div className="rounded-xl bg-slate-50 p-4">
      <p className="text-xs text-slate-400">{label}</p>
      <div className="mt-1 text-sm font-semibold text-slate-800">
        {children}
      </div>
    </div>
  );
}

export default function AdminComplaintsPage() {
  const router = useRouter();

  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState({
    totalComplaints: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    rejected: 0,
    urgent: 0,
  });

  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalPages: 1,
    totalComplaints: 0,
    currentPage: 1,
  });

  // Assign-to-faculty state
  const [assignComplaintData, setAssignComplaintData] = useState(null);
  const [faculty, setFaculty] = useState([]);
  const [facultyLoading, setFacultyLoading] = useState(false);
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [assigning, setAssigning] = useState(false);

  // Complaint details (read-only)
  const [detailComplaint, setDetailComplaint] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");
  const detailRequestRef = useRef(null);

  const fetchAdminData = async () => {
    try {
      const response = await api.get("/auth/me");
      const user = response.data.user;

      if (user.role !== "college_admin") {
        await denyAccessAndRedirect(router, user, "college_admin");
        return;
      }

      fetchStats();
    } catch (error) {
      console.error("Admin authentication error:", error);
      router.replace("/");
    }
  };

  const fetchStats = async () => {
    try {
      const response = await complaintService.getComplaintStats();
      setStats(response.stats);
    } catch (error) {
      console.error("Stats error:", error);
    }
  };

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await complaintService.getAllComplaints({
        page,
        limit: 10,
        status: statusFilter || undefined,
        priority: priorityFilter || undefined,
      });

      setComplaints(response.complaints || []);

      setPagination(
        response.pagination || {
          totalPages: 1,
          totalComplaints: 0,
          currentPage: 1,
        }
      );
    } catch (error) {
      console.error("Complaints error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Complaints",
        text:
          error.response?.data?.message ||
          "Something went wrong while loading complaints.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(fetchAdminData);
  }, []);

  useEffect(() => {
    Promise.resolve().then(fetchComplaints);
  }, [page, statusFilter, priorityFilter]);

  const handleStatusChange = async (id, status) => {
    const result = await Swal.fire({
      title: "Update Complaint Status?",
      text: `Change status to ${status.replace("_", " ")}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Update",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4f46e5",
    });

    if (!result.isConfirmed) return;

    try {
      await complaintService.updateComplaintStatus(id, { status });

      await Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: "Complaint status has been updated successfully.",
        timer: 1500,
        showConfirmButton: false,
      });

      fetchComplaints();
      fetchStats();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update complaint status.",
      });
    }
  };

  const handlePriorityChange = async (id, priority) => {
    try {
      await complaintService.updateComplaintPriority(id, { priority });

      Swal.fire({
        icon: "success",
        title: "Priority Updated",
        timer: 1200,
        showConfirmButton: false,
      });

      fetchComplaints();
      fetchStats();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update complaint priority.",
      });
    }
  };

  const fetchFaculty = async () => {
    try {
      setFacultyLoading(true);

      const response = await api.get("/users/admin/faculty", {
        params: { status: "active", limit: 100 },
      });

      setFaculty(response.data.faculty || []);
    } catch (error) {
      console.error("Faculty fetch error:", error);
      setFaculty([]);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Faculty",
        text:
          error.response?.data?.message ||
          "Could not load faculty list.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setFacultyLoading(false);
    }
  };

  const openAssignModal = async (complaint) => {
    setAssignComplaintData(complaint);
    setSelectedFaculty(
      complaint.assignedTo?._id || complaint.assignedTo || ""
    );

    if (faculty.length === 0) {
      await fetchFaculty();
    }
  };

  const openDetailsModal = async (complaint) => {
    detailRequestRef.current = complaint._id;

    setDetailComplaint(complaint);
    setDetailData(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const response = await complaintService.getAdminComplaintById(
        complaint._id
      );

      // Ignore a late answer for a complaint the admin already closed.
      if (detailRequestRef.current !== complaint._id) return;

      if (!response?.complaint) {
        setDetailError("Complaint details are unavailable.");
        return;
      }

      setDetailData(response.complaint);
    } catch (error) {
      if (detailRequestRef.current !== complaint._id) return;

      console.error("Complaint details error:", error);

      setDetailError(
        error.response?.data?.message ||
          "Unable to load complaint details."
      );
    } finally {
      if (detailRequestRef.current === complaint._id) {
        setDetailLoading(false);
      }
    }
  };

  const closeDetailsModal = () => {
    detailRequestRef.current = null;

    setDetailComplaint(null);
    setDetailData(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const handleAssignFaculty = async () => {
    if (!assignComplaintData?._id) return;

    if (!selectedFaculty) {
      Swal.fire({
        icon: "warning",
        title: "Select Faculty",
        text: "Please select a faculty member before assigning.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    const selectedMember = faculty.find((m) => m._id === selectedFaculty);

    if (!selectedMember) {
      Swal.fire({
        icon: "error",
        title: "Invalid Faculty",
        text: "Selected faculty member was not found.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    const confirmation = await Swal.fire({
      title: "Assign Complaint?",
      text: `Assign this complaint to ${selectedMember.name}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Assign",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4f46e5",
    });

    if (!confirmation.isConfirmed) return;

    try {
      setAssigning(true);

      const response = await complaintService.assignComplaint(
        assignComplaintData._id,
        { facultyId: selectedFaculty }
      );

      await Swal.fire({
        icon: "success",
        title: "Complaint Assigned",
        text:
          response.message || "Complaint assigned successfully.",
        confirmButtonColor: "#4f46e5",
      });

      setAssignComplaintData(null);
      setSelectedFaculty("");

      fetchComplaints();
      fetchStats();
    } catch (error) {
      console.error("Complaint assignment error:", error);

      Swal.fire({
        icon: "error",
        title: "Assignment Failed",
        text:
          error.response?.data?.message ||
          "Unable to assign complaint. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setAssigning(false);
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

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-50 text-red-700";
      case "high":
        return "bg-orange-50 text-orange-700";
      case "medium":
        return "bg-amber-50 text-amber-700";
      case "low":
        return "bg-emerald-50 text-emerald-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatLabel = (value) => {
    if (!value) return "N/A";

    return String(value)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const filteredComplaints = complaints.filter((complaint) => {
    const studentName =
      complaint.studentId?.name?.toLowerCase() || "";

    const title = complaint.title?.toLowerCase() || "";
    const category = complaint.category?.toLowerCase() || "";
    const query = search.toLowerCase();

    return (
      title.includes(query) ||
      category.includes(query) ||
      studentName.includes(query)
    );
  });

  const statCards = [
    {
      title: "Total Complaints",
      value: stats.totalComplaints,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Pending",
      value: stats.pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: stats.inProgress,
      icon: RefreshCw,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Resolved",
      value: stats.resolved,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Urgent",
      value: stats.urgent,
      icon: AlertCircle,
      color: "bg-red-50 text-red-600",
    },
  ];

  return (
    <div>
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-5 sm:p-8">
        {/* Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              All Complaints
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Review and manage complaints submitted by students.
            </p>
          </div>

          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("");
              setPriorityFilter("");
              setPage(1);
            }}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            <Filter size={17} />
            Clear Filters
          </button>
        </div>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
                  >
                    <Icon size={20} />
                  </div>
                </div>

                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  {item.value ?? 0}
                </h3>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* Table Container */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-bold text-slate-900">
                Complaint Records
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                {pagination.totalComplaints || 0} total records
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search complaints..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
              >
                <option value="">All Status</option>
                {statusOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>

              <select
                value={priorityFilter}
                onChange={(e) => {
                  setPriorityFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
              >
                <option value="">All Priorities</option>
                {priorityOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Complaint</th>
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Priority</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Assigned Faculty</th>
                  <th className="px-6 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-16 text-center">
                      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                      <p className="mt-3 text-sm text-slate-400">
                        Loading complaints...
                      </p>
                    </td>
                  </tr>
                ) : filteredComplaints.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="py-16 text-center text-sm text-slate-400"
                    >
                      No complaints found.
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((complaint) => (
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
                        <p className="text-sm font-semibold text-slate-700">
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
                        <select
                          value={complaint.priority || "medium"}
                          onChange={(e) =>
                            handlePriorityChange(
                              complaint._id,
                              e.target.value
                            )
                          }
                          className={`rounded-lg border-0 px-3 py-2 text-xs font-bold outline-none ${getPriorityStyle(
                            complaint.priority
                          )}`}
                        >
                          {priorityOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="px-6 py-5">
                        <select
                          value={complaint.status || "pending"}
                          onChange={(e) =>
                            handleStatusChange(
                              complaint._id,
                              e.target.value
                            )
                          }
                          className={`rounded-lg border-0 px-3 py-2 text-xs font-bold outline-none ${getStatusStyle(
                            complaint.status
                          )}`}
                        >
                          {statusOptions.map((option) => (
                            <option key={option.value} value={option.value}>
                              {option.label}
                            </option>
                          ))}
                        </select>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">
                        {complaint.assignedTo?.name || (
                          <span className="text-slate-400">Not assigned</span>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openDetailsModal(complaint)}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                            title="View complaint details"
                          >
                            <Eye size={14} />
                            View
                          </button>

                          <button
                            type="button"
                            onClick={() => openAssignModal(complaint)}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                          >
                            <UserPlus size={14} />
                            {complaint.assignedTo ? "Reassign" : "Assign"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Cards */}
          <div className="space-y-4 p-4 md:hidden">
            {loading ? (
              <p className="py-10 text-center text-sm text-slate-400">
                Loading complaints...
              </p>
            ) : filteredComplaints.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                No complaints found.
              </p>
            ) : (
              filteredComplaints.map((complaint) => (
                <div
                  key={complaint._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <h3 className="font-bold text-slate-800">
                    {complaint.title}
                  </h3>

                  <p className="mt-1 text-xs capitalize text-slate-400">
                    {complaint.category} · {formatDate(complaint.createdAt)}
                  </p>

                  <p className="mt-3 text-sm text-slate-600">
                    {complaint.studentId?.name || "Unknown"}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        Priority
                      </label>

                      <select
                        value={complaint.priority || "medium"}
                        onChange={(e) =>
                          handlePriorityChange(
                            complaint._id,
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                      >
                        {priorityOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs text-slate-400">
                        Status
                      </label>

                      <select
                        value={complaint.status || "pending"}
                        onChange={(e) =>
                          handleStatusChange(
                            complaint._id,
                            e.target.value
                          )
                        }
                        className="w-full rounded-lg border border-slate-200 px-2 py-2 text-xs"
                      >
                        {statusOptions.map((option) => (
                          <option key={option.value} value={option.value}>
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-xs text-slate-500">
                      {complaint.assignedTo?.name ? (
                        <>Assigned to: <span className="font-semibold text-slate-700">{complaint.assignedTo.name}</span></>
                      ) : (
                        <span className="text-slate-400">Not assigned</span>
                      )}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openDetailsModal(complaint)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                      >
                        <Eye size={13} />
                        View
                      </button>

                      <button
                        type="button"
                        onClick={() => openAssignModal(complaint)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100"
                      >
                        <UserPlus size={13} />
                        {complaint.assignedTo ? "Reassign" : "Assign"}
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              Page {pagination.currentPage || page} of{" "}
              {pagination.totalPages || 1}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <button
                disabled={page >= (pagination.totalPages || 1)}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>

      {/* Assign Faculty Modal */}
      {assignComplaintData && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Assign Faculty
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Assign this complaint to an active faculty member
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAssignComplaintData(null);
                  setSelectedFaculty("");
                }}
                disabled={assigning}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Complaint
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {assignComplaintData.title}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Faculty Member
                </label>

                {facultyLoading ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    Loading faculty...
                  </p>
                ) : faculty.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                    No active faculty members found in this college.
                  </div>
                ) : (
                  <select
                    value={selectedFaculty}
                    onChange={(e) => setSelectedFaculty(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Choose a faculty member</option>

                    {faculty.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name} — {member.departmentId?.name || "No Department"} ({member.email})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={() => {
                    setAssignComplaintData(null);
                    setSelectedFaculty("");
                  }}
                  disabled={assigning}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleAssignFaculty}
                  disabled={
                    assigning ||
                    facultyLoading ||
                    faculty.length === 0 ||
                    !selectedFaculty
                  }
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {assigning ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Assigning...
                    </>
                  ) : (
                    <>
                      <UserPlus size={16} />
                      Assign Complaint
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Complaint Details Modal (read-only) */}
      {detailComplaint && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-slate-950/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-start justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Complaint Details
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  {detailComplaint.title || "Untitled complaint"}
                </p>
              </div>

              <button
                type="button"
                onClick={closeDetailsModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                title="Close details"
              >
                <X size={21} />
              </button>
            </div>

            {detailLoading ? (
              <div className="flex min-h-[220px] flex-col items-center justify-center gap-3 p-6">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                <p className="text-sm text-slate-500">
                  Loading complaint details...
                </p>
              </div>
            ) : detailError ? (
              <div className="p-6">
                <div className="rounded-xl border border-red-200 bg-red-50 p-4">
                  <p className="text-sm font-semibold text-red-700">
                    Unable to load details
                  </p>
                  <p className="mt-1 text-sm text-red-600">{detailError}</p>
                </div>

                <div className="mt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={closeDetailsModal}
                    className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                  >
                    Close
                  </button>

                  <button
                    type="button"
                    onClick={() => openDetailsModal(detailComplaint)}
                    className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    <RefreshCw size={16} />
                    Retry
                  </button>
                </div>
              </div>
            ) : !detailData ? (
              <div className="flex min-h-[200px] flex-col items-center justify-center p-6 text-center">
                <ClipboardList size={34} className="text-slate-300" />
                <p className="mt-3 text-sm font-semibold text-slate-600">
                  No details available
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  This complaint could not be loaded.
                </p>
              </div>
            ) : (
              <div className="space-y-5 p-6">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DetailItem label="Complaint ID">
                    <p className="break-all font-mono text-xs font-normal text-slate-600">
                      {detailData._id}
                    </p>
                  </DetailItem>

                  <DetailItem label="Category">
                    {formatLabel(detailData.category)}
                  </DetailItem>

                  <DetailItem label="Status">
                    <span
                      className={`inline-block rounded-lg px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                        detailData.status
                      )}`}
                    >
                      {formatLabel(detailData.status)}
                    </span>
                  </DetailItem>

                  <DetailItem label="Priority">
                    <span
                      className={`inline-block rounded-lg px-3 py-1.5 text-xs font-bold ${getPriorityStyle(
                        detailData.priority
                      )}`}
                    >
                      {formatLabel(detailData.priority)}
                    </span>
                  </DetailItem>

                  <DetailItem label="Student">
                    <p>{detailData.studentId?.name || "Unknown"}</p>
                    {detailData.studentId?.email ? (
                      <p className="mt-1 text-xs font-normal text-slate-500">
                        {detailData.studentId.email}
                      </p>
                    ) : null}
                  </DetailItem>

                  <DetailItem label="Department">
                    {detailData.departmentId?.name || "Not assigned"}
                  </DetailItem>

                  {/* The detail endpoint returns assignedTo as an id, so the
                      name comes from the row this modal was opened from. */}
                  <DetailItem label="Assigned Faculty">
                    {detailData.assignedTo?.name ||
                      detailComplaint.assignedTo?.name ||
                      "Not assigned"}
                  </DetailItem>

                  <DetailItem label="Assigned On">
                    {detailData.assignedAt
                      ? formatDateTime(detailData.assignedAt)
                      : "Not assigned"}
                  </DetailItem>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Title
                  </p>
                  <h4 className="mt-2 text-base font-bold text-slate-900">
                    {detailData.title || "Untitled complaint"}
                  </h4>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase text-slate-400">
                    Description
                  </p>
                  <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                    {detailData.description || "No description provided."}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <DetailItem label="Created">
                    <span className="font-normal text-slate-600">
                      {formatDateTime(detailData.createdAt)}
                    </span>
                  </DetailItem>

                  <DetailItem label="Last Updated">
                    <span className="font-normal text-slate-600">
                      {formatDateTime(detailData.updatedAt)}
                    </span>
                  </DetailItem>
                </div>

                {detailData.resolutionRemarks ? (
                  <div>
                    <p className="text-xs font-semibold uppercase text-slate-400">
                      Resolution Remarks
                    </p>

                    <div className="mt-2 rounded-xl border border-emerald-100 bg-emerald-50 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                        <CheckCircle2 size={17} />
                        Resolved
                      </div>

                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-emerald-800">
                        {detailData.resolutionRemarks}
                      </p>
                    </div>
                  </div>
                ) : null}
              </div>
            )}

            <div className="flex justify-end border-t border-slate-100 p-5">
              <button
                type="button"
                onClick={closeDetailsModal}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
