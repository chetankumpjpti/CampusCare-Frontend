
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  Building2,
  PlusCircle,
  Search,
  RefreshCw,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  ChevronDown,
  Mail,
  Phone,
  Save,
  X,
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

export default function CollegesPage() {
  const router = useRouter();

  const [colleges, setColleges] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [search, setSearch] = useState("");
  const [openActionMenuId, setOpenActionMenuId] = useState(null);

  const [editModal, setEditModal] = useState(false);
  const [editingCollege, setEditingCollege] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  // Fetch Colleges
  const fetchColleges = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/colleges");

      const data =
        response.data.colleges ||
        response.data.data ||
        response.data;

      setColleges(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch colleges error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
        return;
      }

      if (error.response?.status === 403) {
        router.replace("/dashboard");
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Unable to Load Colleges",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  }, [router]);

  // Verify Super Admin
  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");

        const user =
          response.data.user ||
          response.data.data?.user ||
          response.data.data;

        if (user?.role !== "platform_super_admin") {
          await denyAccessAndRedirect(
            router,
            user,
            "platform_super_admin"
          );
          return;
        }

        await fetchColleges();
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyAdmin();
  }, [router, fetchColleges]);

  // Search
  const filteredColleges = colleges.filter((college) => {
    const query = search.toLowerCase().trim();

    return (
      college.name?.toLowerCase().includes(query) ||
      college.code?.toLowerCase().includes(query) ||
      college.email?.toLowerCase().includes(query) ||
      college.phone?.toLowerCase().includes(query)
    );
  });

  // Status Style
  const getStatusStyle = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";
      case "inactive":
        return "bg-amber-50 text-amber-700 border-amber-100";
      case "suspended":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Change College Status
  const handleStatusChange = async (college) => {
    const result = await Swal.fire({
      title: "Change College Status",
      text: `Select a new status for ${college.name}.`,
      input: "select",
      inputOptions: {
        active: "Active",
        inactive: "Inactive",
        suspended: "Suspended",
      },
      inputValue: college.status || "active",
      inputPlaceholder: "Select status",
      showCancelButton: true,
      confirmButtonText: "Update Status",
      confirmButtonColor: "#4f46e5",
    });

    if (!result.isConfirmed || !result.value) return;
    if (result.value === college.status) return;

    try {
      await api.patch(`/colleges/${college._id}/status`, {
        status: result.value,
      });

      setColleges((prev) =>
        prev.map((item) =>
          item._id === college._id
            ? { ...item, status: result.value }
            : item
        )
      );

      Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: "College status has been updated successfully.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update college status.",
      });
    }
  };

  // Open Edit Modal
  const openEditForm = (college) => {
    setEditingCollege(college);

    setForm({
      name: college.name || "",
      code: college.code || "",
      email: college.email || "",
      phone: college.phone || "",
      address: college.address || "",
    });

    setOpenActionMenuId(null);
    setEditModal(true);
  };

  // Update College
  const handleUpdateCollege = async (e) => {
    e.preventDefault();

    if (!editingCollege || saving) return;

    try {
      setSaving(true);

      const updatedData = {
        name: form.name.trim(),
        code: form.code.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
      };

      await api.patch(
        `/colleges/${editingCollege._id}`,
        updatedData
      );

      await fetchColleges();

      setEditModal(false);
      setEditingCollege(null);
      setForm(emptyForm);

      Swal.fire({
        icon: "success",
        title: "College Updated",
        text: "College details updated successfully.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update college.",
      });
    } finally {
      setSaving(false);
    }
  };

  // Delete College
  const handleDeleteCollege = async (college) => {
    setOpenActionMenuId(null);

    const result = await Swal.fire({
      title: "Delete College?",
      text: `Are you sure you want to permanently delete ${college.name}? This action cannot be undone.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/colleges/${college._id}`);

      setColleges((prev) =>
        prev.filter((item) => item._id !== college._id)
      );

      Swal.fire({
        icon: "success",
        title: "College Deleted",
        text: `${college.name} has been deleted successfully.`,
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      console.error("Delete college error:", error);

      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text:
          error.response?.data?.message ||
          "Unable to delete college. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    }
  };

  // Close Edit Modal
  const closeEditModal = () => {
    if (saving) return;

    setEditModal(false);
    setEditingCollege(null);
    setForm(emptyForm);
  };

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50";

  // Statistics
  const activeCount = colleges.filter(
    (college) => college.status === "active"
  ).length;

  const inactiveCount = colleges.filter(
    (college) => college.status === "inactive"
  ).length;

  const suspendedCount = colleges.filter(
    (college) => college.status === "suspended"
  ).length;

  if (checkingAuth) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Verifying Super Admin...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl p-5 sm:p-8">
        {/* Page Heading */}
        <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              College Management
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and manage all registered colleges.
            </p>
          </div>

          <button
            onClick={() => router.push("/super-admin/add-college")}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            <PlusCircle size={18} />
            Add New College
          </button>
        </div>

        {/* Statistics */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Colleges"
            value={colleges.length}
            color="indigo"
          />
          <StatCard
            title="Active Colleges"
            value={activeCount}
            color="emerald"
          />
          <StatCard
            title="Inactive Colleges"
            value={inactiveCount}
            color="amber"
          />
          <StatCard
            title="Suspended Colleges"
            value={suspendedCount}
            color="red"
          />
        </div>

        {/* College Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-bold text-slate-900">
                All Colleges
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                {filteredColleges.length} college(s) found
              </p>
            </div>

            <div className="flex w-full gap-2 sm:max-w-xs">
              <div className="relative flex-1">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search colleges..."
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                />
              </div>

              <button
                onClick={fetchColleges}
                disabled={loading}
                className="flex h-10 w-10 shrink-0 items-center justify-center self-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
                title="Refresh"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-72 flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm text-slate-400">
                Loading colleges...
              </p>
            </div>
          ) : filteredColleges.length === 0 ? (
            <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
                <Building2 size={30} />
              </div>

              <h3 className="font-bold text-slate-800">
                {search ? "No Colleges Found" : "No Colleges Registered"}
              </h3>

              <p className="mt-2 max-w-sm text-sm text-slate-400">
                {search
                  ? "Try another search term."
                  : "Register your first college to get started."}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50">
                  <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    <th className="px-6 py-4">College</th>
                    <th className="px-6 py-4">Contact</th>
                    <th className="px-6 py-4">Registered</th>
                    <th className="px-6 py-4">Status</th>
                    <th className="px-6 py-4 text-right">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredColleges.map((college) => (
                    <tr
                      key={college._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                            {college.name
                              ?.split(" ")
                              .slice(0, 2)
                              .map((word) => word[0])
                              .join("")
                              .toUpperCase() || "CL"}
                          </div>

                          <div>
                            <p className="font-semibold text-slate-800">
                              {college.name || "N/A"}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Code: {college.code || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4">
                        <p className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail size={14} className="text-slate-400" />
                          {college.email || "N/A"}
                        </p>

                        <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
                          <Phone size={13} />
                          {college.phone || "N/A"}
                        </p>
                      </td>

                      <td className="px-6 py-4 text-sm text-slate-500">
                        {formatDate(college.createdAt)}
                      </td>

                      <td className="px-6 py-4">
                        <button
                          onClick={() => handleStatusChange(college)}
                          className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition hover:opacity-75 ${getStatusStyle(
                            college.status
                          )}`}
                          title="Click to change status"
                        >
                          {formatStatus(college.status)}
                          <ChevronDown size={13} />
                        </button>
                      </td>

                      <td className="px-6 py-4">
                        <div className="relative flex justify-end">
                          <button
                            onClick={() =>
                              setOpenActionMenuId(
                                openActionMenuId === college._id
                                  ? null
                                  : college._id
                              )
                            }
                            className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                            title="More actions"
                          >
                            <MoreVertical size={19} />
                          </button>

                          {openActionMenuId === college._id && (
                            <div className="absolute right-0 top-10 z-30 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
                              <button
                                onClick={() => {
                                  setOpenActionMenuId(null);
                                  router.push(
                                    `/super-admin/colleges/${college._id}`
                                  );
                                }}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                <Eye size={16} />
                                View
                              </button>

                              <button
                                onClick={() => openEditForm(college)}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                              >
                                <Pencil size={16} />
                                Edit
                              </button>

                              <button
                                onClick={() => handleDeleteCollege(college)}
                                className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-red-600 transition hover:bg-red-50"
                              >
                                <Trash2 size={16} />
                                Delete
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
            Showing {filteredColleges.length} of {colleges.length} colleges
          </div>
        </section>

        <p className="mt-6 text-center text-xs text-slate-400">
          © 2026 CampusCare AI. All rights reserved.
        </p>
      </main>

      {/* Edit College Modal */}
      {editModal && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm"
          onClick={closeEditModal}
        >
          <div
            className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Edit College
                </h2>
                <p className="mt-1 text-xs text-slate-400">
                  Update college information
                </p>
              </div>

              <button
                onClick={closeEditModal}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleUpdateCollege} className="p-6">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    College Name *
                  </label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        name: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    College Code *
                  </label>
                  <input
                    name="code"
                    value={form.code}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        code: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        email: e.target.value,
                      }))
                    }
                    className={inputClass}
                    required
                  />
                </div>

                <div>
                  <label className="text-sm font-semibold text-slate-700">
                    Phone Number
                  </label>
                  <input
                    name="phone"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        phone: e.target.value,
                      }))
                    }
                    className={inputClass}
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-sm font-semibold text-slate-700">
                    Address
                  </label>
                  <textarea
                    name="address"
                    rows={3}
                    value={form.address}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        address: e.target.value,
                      }))
                    }
                    className={`${inputClass} resize-none`}
                  />
                </div>
              </div>

              <div className="mt-7 flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeEditModal}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <Save size={17} />
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ title, value, color }) {
  const colors = {
    indigo: "bg-indigo-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-sm font-medium text-slate-500">{title}</p>
      <p className="mt-3 text-3xl font-bold text-slate-900">
        {value}
      </p>
      <div className={`mt-3 h-1.5 w-12 rounded-full ${colors[color]}`} />
    </div>
  );
}
