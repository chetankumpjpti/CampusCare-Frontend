"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  ClipboardList,
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  User,
  Calendar,
} from "lucide-react";
import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

const ACTION_OPTIONS = [
  { value: "", label: "All Actions" },
  { value: "complaint.create", label: "Complaint Created" },
  { value: "complaint.status_change", label: "Complaint Status Changed" },
  { value: "complaint.priority_change", label: "Complaint Priority Changed" },
  { value: "complaint.assign", label: "Complaint Assigned" },
  { value: "complaint.faculty_status_change", label: "Faculty Status Update" },
  { value: "faculty.create", label: "Faculty Created" },
  { value: "faculty.update", label: "Faculty Updated" },
  { value: "faculty.status_change", label: "Faculty Status Changed" },
  { value: "student.create", label: "Student Created" },
  { value: "student.update", label: "Student Updated" },
  { value: "student.delete", label: "Student Deleted" },
  { value: "department.create", label: "Department Created" },
  { value: "department.update", label: "Department Updated" },
  { value: "department.status_change", label: "Department Status Changed" },
  { value: "department.hod_assign", label: "HOD Assigned" },
  { value: "notice.create", label: "Notice Created" },
  { value: "notice.publish", label: "Notice Published" },
];

const TARGET_OPTIONS = [
  { value: "", label: "All Resources" },
  { value: "complaint", label: "Complaint" },
  { value: "faculty", label: "Faculty" },
  { value: "student", label: "Student" },
  { value: "department", label: "Department" },
  { value: "notice", label: "Notice" },
  { value: "user", label: "User" },
];

const ACTION_BADGE_COLORS = {
  "complaint.create": "bg-blue-50 text-blue-700",
  "complaint.status_change": "bg-violet-50 text-violet-700",
  "complaint.priority_change": "bg-amber-50 text-amber-700",
  "complaint.assign": "bg-indigo-50 text-indigo-700",
  "complaint.faculty_status_change": "bg-teal-50 text-teal-700",
  "faculty.create": "bg-emerald-50 text-emerald-700",
  "faculty.update": "bg-cyan-50 text-cyan-700",
  "faculty.status_change": "bg-sky-50 text-sky-700",
  "student.create": "bg-green-50 text-green-700",
  "student.update": "bg-lime-50 text-lime-700",
  "student.delete": "bg-red-50 text-red-700",
  "department.create": "bg-orange-50 text-orange-700",
  "department.update": "bg-yellow-50 text-yellow-700",
  "department.status_change": "bg-rose-50 text-rose-700",
  "department.hod_assign": "bg-purple-50 text-purple-700",
  "notice.create": "bg-pink-50 text-pink-700",
  "notice.publish": "bg-fuchsia-50 text-fuchsia-700",
};

function formatAction(action) {
  if (!action) return "Unknown";
  return action
    .replace(/\./g, " › ")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function formatDate(date) {
  if (!date) return "—";
  return new Date(date).toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function AdminAuditPage() {
  const router = useRouter();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdminVerified, setIsAdminVerified] = useState(false);
  const [actionFilter, setActionFilter] = useState("");
  const [targetTypeFilter, setTargetTypeFilter] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({
    totalLogs: 0,
    totalPages: 1,
    currentPage: 1,
  });

  const fetchLogs = async (currentPage = 1) => {
    try {
      setLoading(true);

      const params = { page: currentPage, limit: 20 };
      if (actionFilter) params.action = actionFilter;
      if (targetTypeFilter) params.targetType = targetTypeFilter;

      const response = await api.get("/audit", { params });
      setLogs(response.data.logs || []);
      setPagination(
        response.data.pagination || {
          totalLogs: 0,
          totalPages: 1,
          currentPage: 1,
        }
      );
    } catch (error) {
      console.error("Audit log fetch error:", error);
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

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

    Promise.resolve().then(() => {
      setPage(1);
      fetchLogs(1);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminVerified, actionFilter, targetTypeFilter]);

  useEffect(() => {
    if (!isAdminVerified) return;

    Promise.resolve().then(() => {
      fetchLogs(page);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdminVerified, page]);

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
    <div>
      {/* Page Header */}
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-indigo-600">
            <ShieldCheck size={18} />
            Administration
          </div>

          <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
            Audit Logs
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Read-only record of all administrative actions in your college.
          </p>
        </div>
      </div>

      {/* Stats bar */}
      <div className="mb-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
            <ClipboardList size={20} />
          </div>

          <div>
            <p className="text-sm font-semibold text-slate-800">
              {pagination.totalLogs.toLocaleString()} total log entries
            </p>
            <p className="text-xs text-slate-400">
              Showing page {pagination.currentPage} of{" "}
              {Math.max(pagination.totalPages, 1)}
            </p>
          </div>
        </div>

        <button
          onClick={() => fetchLogs(page)}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
          Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="mb-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="relative">
          <Search
            size={17}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
          >
            {ACTION_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </div>

        <select
          value={targetTypeFilter}
          onChange={(e) => setTargetTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
        >
          {TARGET_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
      </div>

      {/* Log Table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                <th className="whitespace-nowrap px-5 py-4">Action</th>
                <th className="whitespace-nowrap px-5 py-4">Actor</th>
                <th className="whitespace-nowrap px-5 py-4">Resource</th>
                <th className="whitespace-nowrap px-5 py-4">Description</th>
                <th className="whitespace-nowrap px-5 py-4">Timestamp</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="py-14 text-center">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                    <p className="mt-3 text-sm text-slate-400">
                      Loading audit logs...
                    </p>
                  </td>
                </tr>
              ) : logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-14 text-center">
                    <ClipboardList
                      size={35}
                      className="mx-auto mb-3 text-slate-300"
                    />
                    <p className="font-semibold text-slate-600">
                      No audit logs found
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      Try changing your filters.
                    </p>
                  </td>
                </tr>
              ) : (
                logs.map((log) => (
                  <tr
                    key={log._id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* Action */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-lg px-2.5 py-1 text-xs font-semibold ${
                          ACTION_BADGE_COLORS[log.action] ||
                          "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {formatAction(log.action)}
                      </span>
                    </td>

                    {/* Actor */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-2">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600">
                          <User size={15} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-slate-800">
                            {log.actorName || "—"}
                          </p>
                          <p className="text-xs capitalize text-slate-400">
                            {log.actorRole?.replace("_", " ") || ""}
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Resource */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <p className="text-sm font-medium capitalize text-slate-700">
                        {log.targetType || "—"}
                      </p>
                      {log.targetName && (
                        <p className="mt-0.5 max-w-[160px] truncate text-xs text-slate-400">
                          {log.targetName}
                        </p>
                      )}
                    </td>

                    {/* Description */}
                    <td className="px-5 py-4">
                      <p className="max-w-xs text-sm text-slate-600">
                        {log.description || "—"}
                      </p>
                    </td>

                    {/* Timestamp */}
                    <td className="whitespace-nowrap px-5 py-4">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <Calendar size={13} className="shrink-0" />
                        {formatDate(log.createdAt)}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && logs.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              Showing {logs.length} of {pagination.totalLogs} entries
              {actionFilter || targetTypeFilter ? " (filtered)" : ""}
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
              </button>

              <span className="min-w-[2rem] text-center text-sm font-semibold text-slate-700">
                {page}
              </span>

              <button
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>

      <footer className="mt-8 text-center text-xs text-slate-400">
        <p>CampusCare AI · College Admin · Audit Logs · Read-only</p>
      </footer>
    </div>
  );
}
