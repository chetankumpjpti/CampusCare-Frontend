
"use client";

import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  ClipboardList,
  RefreshCw,
  Bell,
  Users,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  FileText,
  Building2,
  Download,
} from "lucide-react";

import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function HODReportsPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [department, setDepartment] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [notices, setNotices] = useState([]);

  const fetchReports = async () => {
    try {
      setLoading(true);

      const meResponse = await api.get("/auth/me");

      const user =
        meResponse.data.user ||
        meResponse.data.data?.user ||
        meResponse.data.data ||
        meResponse.data;

      if (user?.role !== "hod") {
        await denyAccessAndRedirect(router, user, "hod");
        return;
      }

      const [complaintResponse, facultyResponse, noticeResponse] =
        await Promise.all([
          api.get("/complaints/hod/department"),
          api.get("/complaints/hod/faculty"),
          api.get("/notices/hod"),
        ]);

      setDepartment(
        complaintResponse.data.department ||
        facultyResponse.data.department ||
        noticeResponse.data.department ||
        null
      );

      setComplaints(complaintResponse.data.complaints || []);
      setFaculty(facultyResponse.data.faculty || []);
      setNotices(noticeResponse.data.notices || []);
    } catch (error) {
      console.error("Reports error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Reports data load nahi ho paya.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(fetchReports);
  }, []);

  const total = complaints.length;

  const resolved = complaints.filter(
    (item) => item.status === "resolved"
  ).length;

  const pending = complaints.filter(
    (item) => item.status === "pending"
  ).length;

  const inProgress = complaints.filter(
    (item) => item.status === "in_progress"
  ).length;

  const published = notices.filter(
    (item) => item.status === "published"
  ).length;

  const getPercentage = (value) =>
    total ? Math.round((value / total) * 100) : 0;

  // ── Chart data derived from existing complaints state ──────────────

  // 1. Status distribution for PieChart
  const STATUS_COLORS = {
    pending: "#f59e0b",
    in_progress: "#8b5cf6",
    resolved: "#22c55e",
    rejected: "#ef4444",
  };

  const statusChartData = useMemo(() => {
    const counts = { pending: 0, in_progress: 0, resolved: 0, rejected: 0 };
    complaints.forEach((c) => {
      if (counts[c.status] !== undefined) counts[c.status]++;
    });
    return Object.entries(counts)
      .filter(([, v]) => v > 0)
      .map(([key, value]) => ({
        name: key.replace("_", " ").replace(/\b\w/g, (ch) => ch.toUpperCase()),
        value,
        color: STATUS_COLORS[key],
      }));
  }, [complaints]);

  // 2. Category distribution for BarChart
  const CATEGORY_COLORS = [
    "#6366f1", "#8b5cf6", "#ec4899", "#f59e0b",
    "#22c55e", "#14b8a6", "#3b82f6",
  ];

  const categoryChartData = useMemo(() => {
    const counts = {};
    complaints.forEach((c) => {
      const cat = (c.category || "other")
        .replace(/_/g, " ")
        .replace(/\b\w/g, (ch) => ch.toUpperCase());
      counts[cat] = (counts[cat] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .map(([name, count], idx) => ({
        name,
        count,
        fill: CATEGORY_COLORS[idx % CATEGORY_COLORS.length],
      }));
  }, [complaints]);

  // 3. Monthly complaint trend for LineChart
  const monthlyChartData = useMemo(() => {
    const counts = {};
    complaints.forEach((c) => {
      if (!c.createdAt) return;
      const d = new Date(c.createdAt);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      counts[key] = (counts[key] || 0) + 1;
    });
    return Object.entries(counts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([key, complaints]) => {
        const [year, month] = key.split("-");
        const label = new Date(Number(year), Number(month) - 1, 1)
          .toLocaleString("en-IN", { month: "short", year: "2-digit" });
        return { month: label, complaints };
      });
  }, [complaints]);

  // ───────────────────────────────────────────────────────────────────

  // ── CSV Export ─────────────────────────────────────────────────────

  const handleExportCSV = () => {
    if (complaints.length === 0) {
      Swal.fire({
        icon: "info",
        title: "No data to export",
        text: "There are no complaints in this department to export.",
        confirmButtonColor: "#6366f1",
      });
      return;
    }

    // Escape a single CSV cell value:
    // - Wrap in double-quotes if the value contains a comma, double-quote, or newline
    // - Escape existing double-quotes by doubling them
    const escapeCell = (value) => {
      const str = value === null || value === undefined ? "" : String(value);
      if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
        return `"${str.replace(/"/g, '""')}"`;
      }
      return str;
    };

    const formatDate = (iso) => {
      if (!iso) return "";
      return new Date(iso).toLocaleString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const headers = [
      "Complaint ID",
      "Title",
      "Category",
      "Priority",
      "Status",
      "Assigned Faculty",
      "Created Date",
    ];

    const rows = complaints.map((c) => [
      escapeCell(c._id),
      escapeCell(c.title),
      escapeCell((c.category || "other").replace(/_/g, " ")),
      escapeCell(c.priority || "medium"),
      escapeCell((c.status || "pending").replace(/_/g, " ")),
      escapeCell(c.assignedTo?.name || "Not assigned"),
      escapeCell(formatDate(c.createdAt)),
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map((row) => row.join(",")),
    ].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const deptName = (department?.name || "department").replace(/\s+/g, "_");
    const dateStr = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `${deptName}_complaints_${dateStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // ───────────────────────────────────────────────────────────────────

  const stats = [
    {
      title: "Total Complaints",
      value: total,
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending Complaints",
      value: pending,
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: inProgress,
      icon: AlertCircle,
      color: "bg-purple-50 text-purple-600",
    },
    {
      title: "Resolved",
      value: resolved,
      icon: CheckCircle2,
      color: "bg-green-50 text-green-600",
    },
  ];

  return (
    <div className="w-full">

      {/* Department Analytics Banner */}
      <div className="mb-7 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 p-6 text-white shadow-lg">
        <div className="flex items-center gap-2 text-indigo-100">
          <BarChart3 size={20} />
          <span className="text-sm font-medium">
            Department Analytics
          </span>
        </div>

        <h1 className="mt-3 text-2xl font-bold sm:text-3xl">
          Reports & Performance
        </h1>

        <p className="mt-2 text-sm text-indigo-100">
          {department?.name || "Your Department"} department overview
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            onClick={fetchReports}
            disabled={loading}
            className="flex items-center gap-2 rounded-xl bg-white/15 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/25 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh Reports
          </button>

          <button
            onClick={handleExportCSV}
            disabled={loading || complaints.length === 0}
            className="flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download size={16} />
            Export CSV
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-64 items-center justify-center">
          <RefreshCw
            className="animate-spin text-indigo-600"
            size={30}
          />
        </div>
      ) : (
        <>
          {/* Complaint Stats */}
          <div className="mb-8 grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {stats.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500">
                        {stat.title}
                      </p>

                      <h3 className="mt-2 text-3xl font-bold text-slate-900">
                        {stat.value}
                      </h3>
                    </div>

                    <div className={`rounded-xl p-3 ${stat.color}`}>
                      <Icon size={23} />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Department Overview */}
          <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                  <Users size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Total Faculty
                  </p>

                  <h3 className="text-2xl font-bold text-slate-900">
                    {faculty.length}
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-green-50 p-3 text-green-600">
                  <Bell size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Published Notices
                  </p>

                  <h3 className="text-2xl font-bold text-slate-900">
                    {published}
                  </h3>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-purple-50 p-3 text-purple-600">
                  <FileText size={22} />
                </div>

                <div>
                  <p className="text-sm text-slate-500">
                    Total Notices
                  </p>

                  <h3 className="text-2xl font-bold text-slate-900">
                    {notices.length}
                  </h3>
                </div>
              </div>
            </div>

          </div>

          {/* Complaint Status Report */}
          <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-6">
              <h3 className="text-lg font-bold text-slate-900">
                Complaint Status Report
              </h3>

              <p className="mt-1 text-sm text-slate-500">
                Status-wise department complaint distribution
              </p>
            </div>

            {[
              {
                label: "Pending",
                value: pending,
                color: "bg-amber-500",
              },
              {
                label: "In Progress",
                value: inProgress,
                color: "bg-purple-500",
              },
              {
                label: "Resolved",
                value: resolved,
                color: "bg-green-500",
              },
            ].map((item) => (
              <div key={item.label} className="mb-5 last:mb-0">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-medium text-slate-700">
                    {item.label}
                  </span>

                  <span className="font-semibold text-slate-900">
                    {item.value} ({getPercentage(item.value)}%)
                  </span>
                </div>

                <div className="h-3 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${item.color}`}
                    style={{
                      width: `${getPercentage(item.value)}%`,
                    }}
                  />
                </div>
              </div>
            ))}

            {total === 0 && (
              <p className="mt-5 text-center text-sm text-slate-400">
                There are currently no complaints available in this department.
              </p>
            )}
          </div>

          {/* ── Visual Analytics Charts ───────────────────────────── */}
          <div className="mb-8 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Visual Analytics
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Charts based on department complaint data
              </p>
            </div>

            {complaints.length === 0 ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center shadow-sm">
                <BarChart3 size={36} className="mx-auto mb-3 text-slate-300" />
                <p className="font-semibold text-slate-600">No data to chart</p>
                <p className="mt-1 text-xs text-slate-400">
                  Complaints will appear here once submitted.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">

                {/* Chart 1 — Status Distribution PieChart */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h4 className="mb-1 font-semibold text-slate-800">
                    Status Distribution
                  </h4>
                  <p className="mb-5 text-xs text-slate-400">
                    Complaint count by current status
                  </p>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie
                        data={statusChartData}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        outerRadius={90}
                        label={({ name, value }) => `${name}: ${value}`}
                        labelLine={false}
                      >
                        {statusChartData.map((entry) => (
                          <Cell key={entry.name} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip
                        formatter={(value, name) => [value, name]}
                        contentStyle={{ borderRadius: "12px", fontSize: "13px" }}
                      />
                      <Legend
                        iconType="circle"
                        iconSize={10}
                        wrapperStyle={{ fontSize: "12px" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                {/* Chart 2 — Category Distribution BarChart */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h4 className="mb-1 font-semibold text-slate-800">
                    Complaints by Category
                  </h4>
                  <p className="mb-5 text-xs text-slate-400">
                    Number of complaints per category
                  </p>
                  {categoryChartData.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">
                      No category data available.
                    </p>
                  ) : (
                    <ResponsiveContainer width="100%" height={260}>
                      <BarChart
                        data={categoryChartData}
                        margin={{ top: 5, right: 10, left: 0, bottom: 40 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis
                          dataKey="name"
                          tick={{ fontSize: 11 }}
                          angle={-35}
                          textAnchor="end"
                          interval={0}
                        />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 11 }}
                          width={28}
                        />
                        <Tooltip
                          formatter={(value) => [value, "Complaints"]}
                          contentStyle={{ borderRadius: "12px", fontSize: "13px" }}
                        />
                        <Bar dataKey="count" radius={[6, 6, 0, 0]}>
                          {categoryChartData.map((entry) => (
                            <Cell key={entry.name} fill={entry.fill} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>

                {/* Chart 3 — Monthly Trend LineChart (full width) */}
                <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
                  <h4 className="mb-1 font-semibold text-slate-800">
                    Monthly Complaint Trend
                  </h4>
                  <p className="mb-5 text-xs text-slate-400">
                    Number of complaints submitted each month
                  </p>
                  {monthlyChartData.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-400">
                      Not enough data for a trend chart.
                    </p>
                  ) : (
                    <ResponsiveContainer width="100%" height={240}>
                      <LineChart
                        data={monthlyChartData}
                        margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
                      >
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis dataKey="month" tick={{ fontSize: 12 }} />
                        <YAxis
                          allowDecimals={false}
                          tick={{ fontSize: 12 }}
                          width={28}
                        />
                        <Tooltip
                          formatter={(value) => [value, "Complaints"]}
                          contentStyle={{ borderRadius: "12px", fontSize: "13px" }}
                        />
                        <Legend
                          iconType="circle"
                          iconSize={10}
                          wrapperStyle={{ fontSize: "12px" }}
                        />
                        <Line
                          type="monotone"
                          dataKey="complaints"
                          stroke="#6366f1"
                          strokeWidth={2.5}
                          dot={{ r: 4, fill: "#6366f1" }}
                          activeDot={{ r: 6 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            )}
          </div>
          {/* ── End Visual Analytics ──────────────────────────────── */}

          {/* Department Information */}
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <Building2 size={22} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Department Information
                </h3>

                <p className="text-sm text-slate-500">
                  Current department summary
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Department Name
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {department?.name || "Not available"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Department Code
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {department?.code || "Not available"}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Total Faculty
                </p>

                <p className="mt-1 font-semibold text-slate-900">
                  {faculty.length}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-4">
                <p className="text-xs font-medium text-slate-500">
                  Complaint Resolution Rate
                </p>

                <p className="mt-1 font-semibold text-green-600">
                  {getPercentage(resolved)}%
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
