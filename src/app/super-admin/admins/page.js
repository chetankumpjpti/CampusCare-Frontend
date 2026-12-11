
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  Users,
  PlusCircle,
  RefreshCw,
  Search,
  MoreVertical,
  Eye,
  Pencil,
  Trash2,
  Mail,
  ChevronDown,
} from "lucide-react";

import api from "@/lib/api";

export default function AdminsPage() {
  const router = useRouter();

  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [search, setSearch] = useState("");
  const [openActionMenuId, setOpenActionMenuId] = useState(null);

  // Fetch Admins
  const fetchAdmins = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/admins");

      const data =
        response.data.admins ||
        response.data.data ||
        response.data;

      setAdmins(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fetch admins error:", error);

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
        title: "Unable to Load Admins",
        text:
          error.response?.data?.message ||
          "Please try again.",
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
          response.data.data ||
          response.data;

        if (user?.role !== "platform_super_admin") {
          await Swal.fire({
            icon: "error",
            title: "Access Denied",
            text: "Only Platform Super Admin can access this page.",
            confirmButtonColor: "#4f46e5",
          });

          router.replace("/dashboard");
          return;
        }

        await fetchAdmins();
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyAdmin();
  }, [router, fetchAdmins]);

  // Navigation
  const navigateTo = (route) => {
    setOpenActionMenuId(null);
    router.push(route);
  };

  // Search Admins
  const filteredAdmins = useMemo(() => {
    const query = search.toLowerCase().trim();

    return admins.filter((item) => {
      const name = item.name?.toLowerCase() || "";
      const email = item.email?.toLowerCase() || "";
      const college = item.collegeId?.name?.toLowerCase() || "";
      const code = item.collegeId?.code?.toLowerCase() || "";

      return (
        name.includes(query) ||
        email.includes(query) ||
        college.includes(query) ||
        code.includes(query)
      );
    });
  }, [admins, search]);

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

  // Change Admin Status
  const handleStatusChange = async (selectedAdmin) => {
    const result = await Swal.fire({
      title: "Change Admin Status",
      text: `Select a new status for ${selectedAdmin.name}.`,
      input: "select",
      inputOptions: {
        active: "Active",
        inactive: "Inactive",
        suspended: "Suspended",
      },
      inputValue: selectedAdmin.status || "active",
      inputPlaceholder: "Select status",
      showCancelButton: true,
      confirmButtonText: "Update Status",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#4f46e5",
    });

    if (!result.isConfirmed || !result.value) return;
    if (result.value === selectedAdmin.status) return;

    try {
      await api.patch(`/admins/${selectedAdmin._id}/status`, {
        status: result.value,
      });

      setAdmins((previous) =>
        previous.map((item) =>
          item._id === selectedAdmin._id
            ? { ...item, status: result.value }
            : item
        )
      );

      Swal.fire({
        icon: "success",
        title: "Status Updated",
        text: "Admin status has been updated successfully.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update admin status.",
        confirmButtonColor: "#4f46e5",
      });
    }
  };

  // Delete Admin
  const handleDelete = async (selectedAdmin) => {
    setOpenActionMenuId(null);

    const result = await Swal.fire({
      title: "Delete Admin?",
      text: `Are you sure you want to permanently delete ${selectedAdmin.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/admins/${selectedAdmin._id}`);

      setAdmins((previous) =>
        previous.filter((item) => item._id !== selectedAdmin._id)
      );

      Swal.fire({
        icon: "success",
        title: "Admin Deleted",
        text: `${selectedAdmin.name} has been deleted successfully.`,
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text:
          error.response?.data?.message ||
          "Unable to delete admin.",
        confirmButtonColor: "#4f46e5",
      });
    }
  };

  // Statistics
  const activeCount = admins.filter(
    (item) => item.status === "active"
  ).length;

  const inactiveCount = admins.filter(
    (item) => item.status === "inactive"
  ).length;

  const suspendedCount = admins.filter(
    (item) => item.status === "suspended"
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
    <div className="mx-auto max-w-7xl">

      {/* Page Heading */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Admin Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and manage all registered college administrators.
          </p>
        </div>

        <button
          onClick={() => navigateTo("/super-admin/add-admin")}
          className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
        >
          <PlusCircle size={18} />
          Add New Admin
        </button>
      </div>

      {/* Statistics */}
      <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Admins"
          value={loading ? "—" : admins.length}
          color="indigo"
        />

        <StatCard
          title="Active Admins"
          value={loading ? "—" : activeCount}
          color="emerald"
        />

        <StatCard
          title="Inactive Admins"
          value={loading ? "—" : inactiveCount}
          color="amber"
        />

        <StatCard
          title="Suspended Admins"
          value={loading ? "—" : suspendedCount}
          color="red"
        />
      </div>

      {/* Admin Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Table Header */}
        <div className="flex flex-col gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-bold text-slate-900">
              All College Admins
            </h2>

            <p className="mt-1 text-xs text-slate-400">
              {filteredAdmins.length} admin(s) found
            </p>
          </div>

          <div className="flex w-full gap-2 sm:max-w-sm">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search admins..."
                className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />
            </div>

            <button
              onClick={fetchAdmins}
              disabled={loading}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
              title="Refresh"
            >
              <RefreshCw
                size={18}
                className={loading ? "animate-spin" : ""}
              />
            </button>
          </div>
        </div>

        {/* Table Body */}
        {loading ? (
          <div className="flex min-h-72 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="mt-4 text-sm text-slate-400">
              Loading admins...
            </p>
          </div>
        ) : filteredAdmins.length === 0 ? (
          <div className="flex min-h-72 flex-col items-center justify-center px-5 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <Users size={30} />
            </div>

            <h3 className="font-bold text-slate-800">
              {search ? "No Admins Found" : "No Admins Registered"}
            </h3>

            <p className="mt-2 max-w-sm text-sm text-slate-400">
              {search
                ? "Try another search term."
                : "Add your first college admin to get started."}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1000px] text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Admin</th>
                  <th className="px-6 py-4">College</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Email Verification</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredAdmins.map((item) => (
                  <tr
                    key={item._id}
                    className="transition hover:bg-slate-50/70"
                  >
                    {/* Admin */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-indigo-50 font-bold text-indigo-700">
                          {item.name
                            ?.split(" ")
                            .slice(0, 2)
                            .map((word) => word[0])
                            .join("")
                            .toUpperCase() || "AD"}
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {item.name || "N/A"}
                          </p>

                          <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-400">
                            <Mail size={13} />
                            {item.email || "N/A"}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* College */}
                    <td className="px-6 py-4">
                      <p className="font-medium text-slate-700">
                        {item.collegeId?.name || "N/A"}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        Code: {item.collegeId?.code || "N/A"}
                      </p>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleStatusChange(item)}
                        className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-bold transition hover:opacity-75 ${getStatusStyle(
                          item.status
                        )}`}
                        title="Click to change status"
                      >
                        {formatStatus(item.status)}
                        <ChevronDown size={13} />
                      </button>
                    </td>

                    {/* Email Verification */}
                    <td className="px-6 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1.5 text-xs font-bold ${
                          item.isEmailVerified
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-amber-50 text-amber-700"
                        }`}
                      >
                        {item.isEmailVerified
                          ? "Verified"
                          : "Not Verified"}
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4">
                      <div className="relative flex justify-end">
                        <button
                          onClick={() =>
                            setOpenActionMenuId(
                              openActionMenuId === item._id
                                ? null
                                : item._id
                            )
                          }
                          className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100"
                          title="More actions"
                        >
                          <MoreVertical size={19} />
                        </button>

                        {openActionMenuId === item._id && (
                          <div className="absolute right-0 top-10 z-30 w-40 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">

                            <button
                              onClick={() =>
                                navigateTo(
                                  `/super-admin/admins/${item._id}`
                                )
                              }
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Eye size={16} />
                              View
                            </button>

                            <button
                              onClick={() =>
                                navigateTo(
                                  `/super-admin/admins/${item._id}?edit=true`
                                )
                              }
                              className="flex w-full items-center gap-3 px-4 py-2.5 text-sm text-slate-600 transition hover:bg-indigo-50 hover:text-indigo-700"
                            >
                              <Pencil size={16} />
                              Edit
                            </button>

                            <button
                              onClick={() => handleDelete(item)}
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

        {/* Table Footer */}
        <div className="border-t border-slate-100 px-5 py-4 text-xs text-slate-400">
          Showing {filteredAdmins.length} of {admins.length} admins
        </div>
      </section>

      <p className="mt-6 text-center text-xs text-slate-400">
        © 2026 CampusCare AI. All rights reserved.
      </p>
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
      <p className="text-sm font-medium text-slate-500">
        {title}
      </p>

      <p className="mt-3 text-3xl font-bold text-slate-900">
        {value}
      </p>

      <div className={`mt-3 h-1.5 w-12 rounded-full ${colors[color]}`} />
    </div>
  );
}
