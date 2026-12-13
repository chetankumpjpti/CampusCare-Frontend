
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  ClipboardList,
  RefreshCw,
  UserPlus,
  MoreVertical,
  Search,
  Eye,
  Clock,
  CheckCircle2,
  FileText,
  Building2,
  X,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";
import { complaintService } from "@/services/complaintService";

// Statuses the backend accepts on PATCH /complaints/admin/:id/status.
const statusOptions = [
  { value: "pending", label: "Pending" },
  { value: "in_progress", label: "In Progress" },
  { value: "resolved", label: "Resolved" },
  { value: "rejected", label: "Rejected" },
];

export default function HODComplaintsPage() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [department, setDepartment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [faculty, setFaculty] = useState([]);

  const [loading, setLoading] = useState(true);
  const [facultyLoading, setFacultyLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [assignComplaintData, setAssignComplaintData] = useState(null);
  const [selectedFaculty, setSelectedFaculty] = useState("");
  const [openActionMenu, setOpenActionMenu] = useState(null);

  // Status update state
  const [statusComplaintData, setStatusComplaintData] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const response = await api.get("/complaints/hod/department");

      setDepartment(response.data.department || null);
      setComplaints(response.data.complaints || []);
    } catch (error) {
      console.error("Complaints loading error:", error);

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

  const fetchFaculty = async () => {
    try {
      setFacultyLoading(true);

      const response = await api.get("/complaints/hod/faculty");

      setFaculty(response.data.faculty || []);
    } catch (error) {
      console.error("Faculty loading error:", error);

      setFaculty([]);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Faculty",
        text:
          error.response?.data?.message ||
          "Could not load department faculty.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setFacultyLoading(false);
    }
  };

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

      await Promise.all([
        fetchComplaints(),
        fetchFaculty(),
      ]);
    } catch (error) {
      console.error("HOD authentication error:", error);
      router.replace("/");
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(verifyHOD);
  }, []);

  const openAssignModal = async (complaint) => {
    setAssignComplaintData(complaint);

    setSelectedFaculty(
      complaint.assignedTo?._id ||
      complaint.assignedTo ||
      ""
    );

    if (faculty.length === 0) {
      await fetchFaculty();
    }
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

    const selectedMember = faculty.find(
      (member) => member._id === selectedFaculty
    );

    if (!selectedMember) {
      Swal.fire({
        icon: "error",
        title: "Invalid Faculty",
        text: "Selected faculty member was not found.",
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

      const response = await api.post(
        `/complaints/admin/${assignComplaintData._id}/assign`,
        {
          facultyId: selectedFaculty,
        }
      );

      await Swal.fire({
        icon: "success",
        title: "Complaint Assigned",
        text:
          response.data.message ||
          "Complaint assigned successfully.",
        confirmButtonColor: "#4f46e5",
      });

      setAssignComplaintData(null);
      setSelectedFaculty("");

      await fetchComplaints();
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

  const openStatusModal = (complaint) => {
    setStatusComplaintData(complaint);
    setSelectedStatus(complaint.status || "");
  };

  const closeStatusModal = () => {
    if (updatingStatus) return;

    setStatusComplaintData(null);
    setSelectedStatus("");
  };

  const handleUpdateStatus = async () => {
    if (!statusComplaintData?._id) return;

    // Guard against duplicate submissions while a request is in flight.
    if (updatingStatus) return;

    if (!selectedStatus) {
      Swal.fire({
        icon: "warning",
        title: "Select Status",
        text: "Please choose a status before updating.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    if (selectedStatus === statusComplaintData.status) {
      Swal.fire({
        icon: "info",
        title: "No Change",
        text: `This complaint is already ${formatText(
          statusComplaintData.status
        )}.`,
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    const confirmation = await Swal.fire({
      title: "Update Complaint Status?",
      text: `Change status from ${formatText(
        statusComplaintData.status
      )} to ${formatText(selectedStatus)}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Update",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4f46e5",
    });

    if (!confirmation.isConfirmed) return;

    try {
      setUpdatingStatus(true);

      // Contract: PATCH /complaints/admin/:id/status accepts { status } only.
      const response = await complaintService.updateComplaintStatus(
        statusComplaintData._id,
        { status: selectedStatus }
      );

      await Swal.fire({
        icon: "success",
        title: "Status Updated",
        text:
          response.message || "Complaint status updated successfully.",
        confirmButtonColor: "#4f46e5",
      });

      const updatedComplaint = response.complaint;

      // Keep an open details modal in sync without losing populated fields.
      setSelectedComplaint((current) =>
        current && current._id === statusComplaintData._id
          ? {
              ...current,
              status: updatedComplaint?.status || selectedStatus,
              resolutionRemarks:
                updatedComplaint?.resolutionRemarks ??
                current.resolutionRemarks,
              updatedAt: updatedComplaint?.updatedAt || current.updatedAt,
            }
          : current
      );

      setStatusComplaintData(null);
      setSelectedStatus("");

      await fetchComplaints();
    } catch (error) {
      console.error("Complaint status update error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update complaint status. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const formatText = (value) => {
    if (!value) return "N/A";

    return String(value)
      .replace(/_/g, " ")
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

  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const searchText = search.toLowerCase();

      const matchesSearch =
        !searchText ||
        complaint.title?.toLowerCase().includes(searchText) ||
        complaint.description?.toLowerCase().includes(searchText) ||
        complaint.studentId?.name?.toLowerCase().includes(searchText) ||
        complaint.category?.toLowerCase().includes(searchText);

      const matchesStatus =
        statusFilter === "all" ||
        complaint.status === statusFilter;

      const matchesPriority =
        priorityFilter === "all" ||
        complaint.priority === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [complaints, search, statusFilter, priorityFilter]);

  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      icon: ClipboardList,
      color: "bg-indigo-50 text-indigo-600",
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
      icon: RefreshCw,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  if (!user && loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading complaints...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl p-5 sm:p-8">

        {/* Page Heading */}
        <section className="mb-8 rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg">
          <p className="text-sm font-medium text-indigo-100">
            HOD Complaint Management
          </p>

          <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
            Department Complaints
          </h1>

          <p className="mt-2 text-sm text-indigo-100">
            View, search, assign and monitor complaints submitted by students
            in your department.
          </p>

          <div className="mt-5 flex items-center gap-2 text-sm text-indigo-100">
            <Building2 size={17} />
            {department?.name || "Department"}
            {department?.code ? ` (${department.code})` : ""}
          </div>
        </section>

        {/* Stats */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon size={21} />
                  </div>
                </div>

                <h3 className="mt-5 text-3xl font-bold text-slate-900">
                  {loading ? "—" : item.value}
                </h3>

                <p className="mt-1 text-sm font-semibold text-slate-600">
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* Filters */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-bold text-slate-900">
                All Department Complaints
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Search and filter complaints
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                fetchComplaints();
                fetchFaculty();
              }}
              disabled={loading || facultyLoading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={loading ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search complaints..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="rejected">Rejected</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500"
            >
              <option value="all">All Priorities</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
        </section>

        {/* Complaints Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 p-5">
            <div>
              <h3 className="font-bold text-slate-900">
                Complaint Records
              </h3>
              <p className="mt-1 text-xs text-slate-400">
                Showing {filteredComplaints.length} of {complaints.length} complaints
              </p>
            </div>

            <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
              {filteredComplaints.length} Records
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="whitespace-nowrap px-6 py-4">Complaint</th>
                  <th className="whitespace-nowrap px-6 py-4">Student</th>
                  <th className="whitespace-nowrap px-6 py-4">Priority</th>
                  <th className="whitespace-nowrap px-6 py-4">Date</th>
                  <th className="whitespace-nowrap px-6 py-4">Status</th>
                  <th className="whitespace-nowrap px-6 py-4">Assigned Faculty</th>
                  <th className="whitespace-nowrap px-6 py-4">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-14 text-center text-sm text-slate-400">
                      Loading complaints...
                    </td>
                  </tr>
                ) : filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="py-14 text-center">
                      <FileText size={35} className="mx-auto mb-3 text-slate-300" />
                      <p className="font-semibold text-slate-600">
                        No complaints found
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        Try changing your search or filters.
                      </p>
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
                          {complaint.title || "Untitled Complaint"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          {formatText(complaint.category)}
                        </p>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">
                        {complaint.studentId?.name || "Student"}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${getPriorityStyle(complaint.priority)}`}>
                          {formatText(complaint.priority)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-500">
                        {complaint.createdAt
                          ? new Date(complaint.createdAt).toLocaleDateString("en-IN")
                          : "N/A"}
                      </td>

                      <td className="px-6 py-5">
                        <span className={`whitespace-nowrap rounded-lg px-3 py-2 text-xs font-bold ${getStatusStyle(complaint.status)}`}>
                          {formatText(complaint.status)}
                        </span>
                      </td>

                      <td className="whitespace-nowrap px-6 py-5 text-sm text-slate-600">
                        {complaint.assignedTo?.name || "Not Assigned"}
                      </td>

                      <td className="px-6 py-5">
                        <div className="relative flex justify-center">
                          <button
                            type="button"
                            onClick={() =>
                              setOpenActionMenu(
                                openActionMenu === complaint._id
                                  ? null
                                  : complaint._id
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
                            title="More actions"
                          >
                            <MoreVertical size={20} />
                          </button>

                          {openActionMenu === complaint._id && (
                            <div className="absolute right-8 top-0 z-30 w-48 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedComplaint(complaint);
                                  setOpenActionMenu(null);
                                }}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                <Eye size={16} />
                                View Details
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenu(null);
                                  openStatusModal(complaint);
                                }}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
                              >
                                <CheckCircle2 size={16} />
                                Update Status
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setOpenActionMenu(null);
                                  openAssignModal(complaint);
                                }}
                                className="flex w-full items-center gap-3 px-4 py-3 text-left text-sm font-medium text-slate-700 transition hover:bg-emerald-50 hover:text-emerald-700"
                              >
                                <UserPlus size={16} />
                                {complaint.assignedTo
                                  ? "Reassign Faculty"
                                  : "Assign Faculty"}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 CampusCare AI. All rights reserved.</p>
          <p>Smart Campus Management Platform</p>
        </footer>
      </main>

      {/* Complaint Details Modal */}
      {selectedComplaint && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Complaint Details
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Complete complaint information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setSelectedComplaint(null)}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Complaint Title
                </p>
                <h4 className="mt-2 text-lg font-bold text-slate-900">
                  {selectedComplaint.title || "Untitled Complaint"}
                </h4>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Student</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedComplaint.studentId?.name || "Student"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Category</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatText(selectedComplaint.category)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Status</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatText(selectedComplaint.status)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="text-xs text-slate-400">Priority</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {formatText(selectedComplaint.priority)}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="text-xs text-slate-400">Assigned Faculty</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedComplaint.assignedTo?.name || "Not Assigned"}
                  </p>
                </div>

                <div className="rounded-xl bg-slate-50 p-4 sm:col-span-2">
                  <p className="text-xs text-slate-400">Submitted On</p>
                  <p className="mt-1 font-semibold text-slate-800">
                    {selectedComplaint.createdAt
                      ? new Date(selectedComplaint.createdAt).toLocaleString("en-IN")
                      : "N/A"}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase text-slate-400">
                  Description
                </p>
                <p className="mt-2 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-700">
                  {selectedComplaint.description || "No description provided."}
                </p>
              </div>

              {/* Resolution details, when the complaint has been resolved. */}
              {selectedComplaint.status === "resolved" &&
                selectedComplaint.resolutionRemarks && (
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
                        {selectedComplaint.resolutionRemarks}
                      </p>
                    </div>
                  </div>
                )}
            </div>

            <div className="flex justify-end gap-3 border-t border-slate-100 p-5">
              <button
                type="button"
                onClick={() => openStatusModal(selectedComplaint)}
                className="flex items-center gap-2 rounded-xl border border-indigo-200 px-5 py-2.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
              >
                <CheckCircle2 size={16} />
                Update Status
              </button>

              <button
                type="button"
                onClick={() => setSelectedComplaint(null)}
                className="rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Assign Faculty Modal */}
      {assignComplaintData && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Assign Faculty
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Assign this complaint to your department faculty
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setAssignComplaintData(null);
                  setSelectedFaculty("");
                }}
                disabled={assigning}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-400">
                  Complaint
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {assignComplaintData.title}
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Select Faculty
                </label>

                {facultyLoading ? (
                  <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">
                    Loading faculty members...
                  </p>
                ) : faculty.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-700">
                    No faculty members found in your department.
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
                        {member.name} ({member.email})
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

      {/* Update Status Modal */}
      {statusComplaintData && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h3 className="text-lg font-bold text-slate-900">
                  Update Status
                </h3>
                <p className="mt-1 text-xs text-slate-400">
                  Change the status of this department complaint
                </p>
              </div>

              <button
                type="button"
                onClick={closeStatusModal}
                disabled={updatingStatus}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-40"
              >
                <X size={21} />
              </button>
            </div>

            <div className="space-y-5 p-6">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-semibold text-slate-400">
                  Complaint
                </p>
                <p className="mt-1 font-semibold text-slate-800">
                  {statusComplaintData.title || "Untitled Complaint"}
                </p>
                <p className="mt-2 text-xs text-slate-500">
                  Current status:{" "}
                  <span className="font-semibold text-slate-700">
                    {formatText(statusComplaintData.status)}
                  </span>
                </p>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  New Status
                </label>

                <div className="space-y-2">
                  {statusOptions.map((option) => {
                    const isCurrent =
                      statusComplaintData.status === option.value;
                    const isSelected = selectedStatus === option.value;

                    return (
                      <button
                        key={option.value}
                        type="button"
                        disabled={isCurrent || updatingStatus}
                        onClick={() => setSelectedStatus(option.value)}
                        className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 text-left text-sm font-semibold transition ${
                          isSelected && !isCurrent
                            ? "border-indigo-500 bg-indigo-50 text-indigo-700"
                            : "border-slate-200 text-slate-600 hover:bg-slate-50"
                        } disabled:cursor-not-allowed disabled:opacity-60`}
                      >
                        <span>{option.label}</span>

                        {isCurrent ? (
                          <span className="rounded-md bg-slate-200 px-2 py-0.5 text-[11px] font-bold uppercase text-slate-600">
                            Current
                          </span>
                        ) : isSelected ? (
                          <CheckCircle2 size={16} />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end gap-3 border-t border-slate-100 pt-5">
                <button
                  type="button"
                  onClick={closeStatusModal}
                  disabled={updatingStatus}
                  className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleUpdateStatus}
                  disabled={
                    updatingStatus ||
                    !selectedStatus ||
                    selectedStatus === statusComplaintData.status
                  }
                  className="flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {updatingStatus ? (
                    <>
                      <RefreshCw size={16} className="animate-spin" />
                      Updating...
                    </>
                  ) : (
                    <>
                      <CheckCircle2 size={16} />
                      Update Status
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
