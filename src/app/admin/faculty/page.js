
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Users,
  UserPlus,
  Search,
  RefreshCw,
  MoreVertical,
  Pencil,
  Power,
  X,
  Mail,
  Building2,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

const initialForm = {
  name: "",
  email: "",
  password: "",
  departmentId: "",
};

export default function AdminFacultyPage() {
  const router = useRouter();

  const [faculty, setFaculty] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [stats, setStats] = useState({
    totalFaculty: 0,
    activeFaculty: 0,
    inactiveFaculty: 0,
    suspendedFaculty: 0,
  });

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalFaculty: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10,
  });

  const [showModal, setShowModal] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [form, setForm] = useState(initialForm);
  const [saving, setSaving] = useState(false);
  const [activeMenu, setActiveMenu] = useState(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const fetchDepartments = useCallback(async () => {
    try {
      const response = await api.get("/departments");
      setDepartments(response.data.departments || []);
    } catch (error) {
      console.error("Fetch departments error:", error);
      setDepartments([]);
    }
  }, []);

  const fetchFaculty = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/users/admin/faculty", {
        params: {
          search,
          status: statusFilter,
          department: departmentFilter,
          page,
          limit: 10,
        },
      });

      setFaculty(response.data.faculty || []);
      setStats(
        response.data.stats || {
          totalFaculty: 0,
          activeFaculty: 0,
          inactiveFaculty: 0,
          suspendedFaculty: 0,
        }
      );

      setPagination(
        response.data.pagination || {
          totalFaculty: 0,
          totalPages: 1,
          currentPage: 1,
          limit: 10,
        }
      );
    } catch (error) {
      console.error("Fetch faculty error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to load faculty",
        text:
          error.response?.data?.message ||
          "Something went wrong while fetching faculty.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [search, statusFilter, departmentFilter, page]);

  // Verify Admin
  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (!user || user.role !== "college_admin") {
          await denyAccessAndRedirect(router, user, "college_admin");
          return;
        }

        if (isMounted) {
          setIsAdminVerified(true);
        }
      } catch (error) {
        console.error("Admin verification error:", error);

        if (isMounted) {
          router.replace("/");
        }
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [router]);

  useEffect(() => {
    if (!isAdminVerified) return;

    Promise.resolve().then(fetchDepartments);
  }, [isAdminVerified, fetchDepartments]);

  useEffect(() => {
    if (!isAdminVerified) return;

    const timer = setTimeout(() => {
      fetchFaculty();
    }, 300);

    return () => clearTimeout(timer);
  }, [isAdminVerified, fetchFaculty]);

  const handleRefresh = () => {
    setRefreshing(true);
    fetchFaculty();
  };

  const openCreateModal = () => {
    setEditingFaculty(null);
    setForm(initialForm);
    setShowModal(true);
    setActiveMenu(null);
  };

  const openEditModal = (item) => {
    setEditingFaculty(item);

    setForm({
      name: item.name || "",
      email: item.email || "",
      password: "",
      departmentId:
        typeof item.departmentId === "object"
          ? item.departmentId?._id || ""
          : item.departmentId || "",
    });

    setShowModal(true);
    setActiveMenu(null);
  };

  const closeModal = () => {
    if (saving) return;

    setShowModal(false);
    setEditingFaculty(null);
    setForm(initialForm);
  };

  const handleFormChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.name.trim() || !form.email.trim() || !form.departmentId) {
      Swal.fire({
        icon: "warning",
        title: "Missing fields",
        text: "Please fill all required fields.",
      });
      return;
    }

    if (!editingFaculty && form.password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Invalid password",
        text: "Password must be at least 8 characters.",
      });
      return;
    }

    try {
      setSaving(true);

      if (editingFaculty) {
        await api.patch(
          `/users/admin/faculty/${editingFaculty._id}`,
          {
            name: form.name.trim(),
            email: form.email.trim(),
            departmentId: form.departmentId,
          }
        );
      } else {
        await api.post("/users/admin/faculty", {
          name: form.name.trim(),
          email: form.email.trim(),
          password: form.password,
          departmentId: form.departmentId,
        });
      }

      setShowModal(false);
      setEditingFaculty(null);
      setForm(initialForm);

      await fetchFaculty();

      Swal.fire({
        icon: "success",
        title: editingFaculty ? "Faculty Updated" : "Faculty Created",
        text: editingFaculty
          ? "Faculty details updated successfully."
          : "New faculty member created successfully.",
        timer: 1800,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Operation Failed",
        text:
          error.response?.data?.message ||
          "Unable to save faculty details.",
      });
    } finally {
      setSaving(false);
    }
  };

  const toggleFacultyStatus = async (item) => {
    const newStatus = item.status === "active" ? "inactive" : "active";

    setActiveMenu(null);

    const result = await Swal.fire({
      title: `${newStatus === "active" ? "Activate" : "Deactivate"} Faculty?`,
      text: `Are you sure you want to ${newStatus === "active" ? "activate" : "deactivate"} ${item.name}?`,
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Continue",
      cancelButtonText: "Cancel",
      confirmButtonColor: newStatus === "active" ? "#16a34a" : "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await api.patch(`/users/admin/faculty/${item._id}/status`, {
        status: newStatus,
      });

      await fetchFaculty();

      Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: `Faculty ${newStatus === "active" ? "activated" : "deactivated"} successfully.`,
        timer: 1600,
        showConfirmButton: false,
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update faculty status.",
      });
    }
  };

  const getStatusStyle = (status) => {
    if (status === "active") {
      return "bg-green-100 text-green-700";
    }

    if (status === "suspended") {
      return "bg-red-100 text-red-700";
    }

    return "bg-amber-100 text-amber-700";
  };

  const getInitials = (name = "") => {
    return name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0])
      .join("")
      .toUpperCase();
  };

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("");
    setDepartmentFilter("");
    setPage(1);
  };

  if (!isAdminVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Verifying administrator...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-5 sm:p-8">
        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
              <GraduationCap size={18} />
              Administration
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Faculty Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage faculty members, departments and account status.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleRefresh}
              disabled={loading}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-100 disabled:opacity-50"
            >
              <RefreshCw
                size={17}
                className={refreshing ? "animate-spin" : ""}
              />
              Refresh
            </button>

            <button
              onClick={openCreateModal}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
            >
              <UserPlus size={18} />
              Add Faculty
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Total Faculty"
            value={stats.totalFaculty}
            icon={<Users size={22} />}
            color="blue"
          />

          <StatCard
            title="Active Faculty"
            value={stats.activeFaculty}
            icon={<CheckCircle2 size={22} />}
            color="green"
          />

          <StatCard
            title="Inactive Faculty"
            value={stats.inactiveFaculty}
            icon={<Clock size={22} />}
            color="amber"
          />

          <StatCard
            title="Suspended Faculty"
            value={stats.suspendedFaculty}
            icon={<XCircle size={22} />}
            color="red"
          />
        </div>

        {/* Filters */}
        <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="relative">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                placeholder="Search name or email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Departments</option>

              {departments.map((department) => (
                <option key={department._id} value={department._id}>
                  {department.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="suspended">Suspended</option>
            </select>
          </div>

          {(search || statusFilter || departmentFilter) && (
            <div className="mt-3 flex justify-end">
              <button
                onClick={clearFilters}
                className="text-sm font-semibold text-blue-600 hover:text-blue-800"
              >
                Clear Filters
              </button>
            </div>
          )}
        </div>

        {/* Faculty Table */}
        <div className="overflow-visible rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">
                Faculty Directory
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {pagination.totalFaculty} faculty members found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <RefreshCw className="animate-spin text-blue-600" size={30} />
            </div>
          ) : faculty.length === 0 ? (
            <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
              <div className="mb-3 rounded-full bg-slate-100 p-4">
                <Users size={30} className="text-slate-400" />
              </div>

              <h3 className="font-bold text-slate-800">
                No Faculty Found
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Add a faculty member or change your search filters.
              </p>

              <button
                onClick={openCreateModal}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Add Faculty
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="px-5 py-4 font-semibold">Faculty</th>
                      <th className="px-5 py-4 font-semibold">Department</th>
                      <th className="px-5 py-4 font-semibold">Joined</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 text-right font-semibold">
                        Action
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {faculty.map((item) => (
                      <tr
                        key={item._id}
                        className="transition hover:bg-slate-50"
                      >
                        <td className="px-5 py-4">
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
                              {getInitials(item.name)}
                            </div>

                            <div className="min-w-0">
                              <p className="truncate text-sm font-semibold text-slate-900">
                                {item.name}
                              </p>
                              <p className="flex items-center gap-1 truncate text-xs text-slate-500">
                                <Mail size={12} />
                                {item.email}
                              </p>
                            </div>
                          </div>
                        </td>

                        <td className="px-5 py-4">
                          <p className="text-sm font-medium text-slate-700">
                            {item.departmentId?.name || "Not Assigned"}
                          </p>
                          <p className="text-xs text-slate-400">
                            {item.departmentId?.code || ""}
                          </p>
                        </td>

                        <td className="px-5 py-4 text-sm text-slate-600">
                          {formatDate(item.createdAt)}
                        </td>

                        <td className="px-5 py-4">
                          <span
                            className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(item.status)}`}
                          >
                            {item.status}
                          </span>
                        </td>

                        <td className="relative px-5 py-4 text-right">
                          <button
                            onClick={() =>
                              setActiveMenu(
                                activeMenu === item._id ? null : item._id
                              )
                            }
                            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
                          >
                            <MoreVertical size={19} />
                          </button>

                          {activeMenu === item._id && (
                            <ActionMenu
                              item={item}
                              onEdit={openEditModal}
                              onToggle={toggleFacultyStatus}
                            />
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-4 md:hidden">
                {faculty.map((item) => (
                  <div
                    key={item._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                          {getInitials(item.name)}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate font-semibold text-slate-900">
                            {item.name}
                          </p>
                          <p className="truncate text-xs text-slate-500">
                            {item.email}
                          </p>
                        </div>
                      </div>

                      <div className="relative shrink-0">
                        <button
                          onClick={() =>
                            setActiveMenu(
                              activeMenu === item._id ? null : item._id
                            )
                          }
                          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
                        >
                          <MoreVertical size={19} />
                        </button>

                        {activeMenu === item._id && (
                          <ActionMenu
                            item={item}
                            onEdit={openEditModal}
                            onToggle={toggleFacultyStatus}
                          />
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                      <div>
                        <p className="flex items-center gap-1 text-xs text-slate-500">
                          <Building2 size={13} />
                          {item.departmentId?.name || "Not Assigned"}
                        </p>
                        <p className="mt-1 text-xs text-slate-400">
                          Joined: {formatDate(item.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(item.status)}`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* Pagination */}
          {!loading && faculty.length > 0 && (
            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
              <p className="text-xs text-slate-500">
                Page {pagination.currentPage} of{" "}
                {Math.max(pagination.totalPages, 1)}
              </p>

              <div className="flex items-center gap-2">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((prev) => prev - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>

                <span className="min-w-8 text-center text-sm font-semibold text-slate-700">
                  {page}
                </span>

                <button
                  disabled={page >= pagination.totalPages}
                  onClick={() => setPage((prev) => prev + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
          <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingFaculty ? "Edit Faculty" : "Add New Faculty"}
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  {editingFaculty
                    ? "Update faculty member details."
                    : "Create a faculty account for your college."}
                </p>
              </div>

              <button
                onClick={closeModal}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 p-6">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Full Name *
                </label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleFormChange}
                  placeholder="Enter faculty name"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Email Address *
                </label>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleFormChange}
                  placeholder="faculty@college.com"
                  required
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                />
              </div>

              {!editingFaculty && (
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Password *
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={form.password}
                    onChange={handleFormChange}
                    placeholder="Minimum 8 characters"
                    minLength={8}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                  />
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Department *
                </label>
                <select
                  name="departmentId"
                  value={form.departmentId}
                  onChange={handleFormChange}
                  required
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
                >
                  <option value="">Select Department</option>

                  {departments
                    .filter((department) => department.status === "active")
                    .map((department) => (
                      <option key={department._id} value={department._id}>
                        {department.name} ({department.code})
                      </option>
                    ))}
                </select>

                {departments.filter(
                  (department) => department.status === "active"
                ).length === 0 && (
                  <p className="mt-1 text-xs text-red-500">
                    No active departments available.
                  </p>
                )}
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && <RefreshCw size={16} className="animate-spin" />}
                  {saving
                    ? "Saving..."
                    : editingFaculty
                      ? "Save Changes"
                      : "Create Faculty"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({ title, value, icon, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    amber: "bg-amber-50 text-amber-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-3 ${colors[color]}`}>{icon}</div>
      </div>

      <p className="mt-4 text-3xl font-bold text-slate-900">{value ?? 0}</p>
    </div>
  );
}

function ActionMenu({ item, onEdit, onToggle }) {
  return (
    <div className="absolute right-8 top-8 z-50 w-48 rounded-xl border border-slate-200 bg-white p-1.5 text-left shadow-xl">
      <button
        onClick={() => onEdit(item)}
        className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
      >
        <Pencil size={15} />
        Edit Faculty
      </button>

      <button
        onClick={() => onToggle(item)}
        className={`flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-slate-50 ${
          item.status === "active" ? "text-red-600" : "text-green-600"
        }`}
      >
        <Power size={15} />
        {item.status === "active" ? "Deactivate" : "Activate"}
      </button>
    </div>
  );
}
