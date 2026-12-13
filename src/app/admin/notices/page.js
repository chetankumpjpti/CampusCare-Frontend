
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";
import Swal from "sweetalert2";
import {
  Plus,
  Search,
  Bell,
  Send,
  FileText,
  Users,
  Calendar,
  X,
  MoreVertical,
  Loader2,
  RefreshCw,
} from "lucide-react";

const categories = [
  "academic",
  "examination",
  "event",
  "holiday",
  "general",
  "other",
];

const audiences = [
  { value: "student", label: "Students" },
  { value: "faculty", label: "Faculty" },
  { value: "hod", label: "HODs" },
  { value: "college_admin", label: "College Admin" },
];

export default function AdminNoticesPage() {
  const router = useRouter();

  const [notices, setNotices] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [openMenu, setOpenMenu] = useState(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const [form, setForm] = useState({
    title: "",
    content: "",
    category: "general",
    targetAudience: ["student"],
    departmentIds: [],
    expiresAt: "",
  });

  const fetchData = async () => {
    try {
      setLoading(true);

      const [noticeRes, departmentRes] = await Promise.all([
        api.get("/notices/all"),
        api.get("/departments"),
      ]);

      setNotices(noticeRes.data.notices || []);
      setDepartments(departmentRes.data.departments || []);
    } catch (error) {
      console.error("Notice fetch error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message || "Failed to load notices.",
        "error"
      );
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

    Promise.resolve().then(fetchData);
  }, [isAdminVerified]);

  const handleAudienceChange = (value) => {
    setForm((prev) => ({
      ...prev,
      targetAudience: prev.targetAudience.includes(value)
        ? prev.targetAudience.filter((item) => item !== value)
        : [...prev.targetAudience, value],
    }));
  };

  const handleDepartmentChange = (value) => {
    setForm((prev) => ({
      ...prev,
      departmentIds: prev.departmentIds.includes(value)
        ? prev.departmentIds.filter((item) => item !== value)
        : [...prev.departmentIds, value],
    }));
  };

  const resetForm = () => {
    setForm({
      title: "",
      content: "",
      category: "general",
      targetAudience: ["student"],
      departmentIds: [],
      expiresAt: "",
    });
  };

  const createNotice = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.content.trim()) {
      return Swal.fire("Required", "Title and content are required.", "warning");
    }

    if (form.targetAudience.length === 0) {
      return Swal.fire("Required", "Select at least one target audience.", "warning");
    }

    try {
      setSaving(true);

      const payload = {
        ...form,
        departmentIds: form.departmentIds,
        expiresAt: form.expiresAt || null,
      };

      await api.post("/notices", payload);

      await Swal.fire(
        "Success",
        "Notice created as draft successfully.",
        "success"
      );

      setShowForm(false);
      resetForm();
      await fetchData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Failed to create notice.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const publishNotice = async (noticeId) => {
    const result = await Swal.fire({
      title: "Publish Notice?",
      text: "This notice will become visible to its selected audience.",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Publish",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.patch(`/notices/${noticeId}/publish`);

      await Swal.fire(
        "Published",
        "Notice published and notifications generated successfully.",
        "success"
      );

      setOpenMenu(null);
      await fetchData();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Failed to publish notice.",
        "error"
      );
    }
  };

  const filteredNotices = notices.filter((notice) => {
    const matchesSearch =
      notice.title?.toLowerCase().includes(search.toLowerCase()) ||
      notice.content?.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" || notice.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const formatDate = (date) => {
    if (!date) return "—";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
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
    <div className="min-h-screen bg-slate-50 p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-7xl space-y-6">

        {/* Header */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Bell className="text-blue-600" size={25} />
              <h1 className="text-2xl font-bold text-slate-800">
                Notice Management
              </h1>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Create, manage and publish college announcements.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchData}
              disabled={loading}
              className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              <RefreshCw size={16} />
              Refresh
            </button>

            <button
              onClick={() => setShowForm(true)}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={18} />
              Create Notice
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Total Notices</p>
              <FileText className="text-blue-500" size={21} />
            </div>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {notices.length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Published</p>
              <Send className="text-green-500" size={21} />
            </div>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {notices.filter((n) => n.status === "published").length}
            </h2>
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm text-slate-500">Drafts</p>
              <FileText className="text-amber-500" size={21} />
            </div>
            <h2 className="mt-2 text-3xl font-bold text-slate-800">
              {notices.filter((n) => n.status === "draft").length}
            </h2>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              placeholder="Search notices..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-lg border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none focus:border-blue-500"
          >
            <option value="all">All Status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>

        {/* Notice List */}
        <div className="overflow-visible rounded-xl border border-slate-200 bg-white">
          <div className="border-b border-slate-100 p-5">
            <h2 className="font-semibold text-slate-800">All Notices</h2>
            <p className="mt-1 text-xs text-slate-500">
              {filteredNotices.length} notice(s) found
            </p>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-blue-600" size={30} />
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="py-16 text-center">
              <Bell className="mx-auto text-slate-300" size={40} />
              <p className="mt-3 font-medium text-slate-600">
                No notices found
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Create your first college notice.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotices.map((notice) => (
                <div
                  key={notice._id}
                  className="flex flex-col gap-4 p-5 transition hover:bg-slate-50 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-semibold text-slate-800">
                        {notice.title}
                      </h3>

                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                          notice.status === "published"
                            ? "bg-green-100 text-green-700"
                            : notice.status === "draft"
                            ? "bg-amber-100 text-amber-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {notice.status}
                      </span>
                    </div>

                    <p className="mt-2 line-clamp-2 text-sm text-slate-600">
                      {notice.content}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <Calendar size={14} />
                        {formatDate(notice.createdAt)}
                      </span>

                      <span className="flex items-center gap-1">
                        <Users size={14} />
                        {notice.targetAudience?.join(", ")}
                      </span>

                      <span>
                        Category: {notice.category}
                      </span>
                    </div>

                    <div className="mt-2 flex flex-wrap gap-1">
                      {notice.departmentIds?.length > 0 ? (
                        notice.departmentIds.map((department) => (
                          <span
                            key={department._id}
                            className="rounded-md bg-blue-50 px-2 py-1 text-xs text-blue-700"
                          >
                            {department.name}
                          </span>
                        ))
                      ) : (
                        <span className="rounded-md bg-purple-50 px-2 py-1 text-xs text-purple-700">
                          All Departments
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="relative self-end sm:self-center">
                    <button
                      onClick={() =>
                        setOpenMenu(
                          openMenu === notice._id ? null : notice._id
                        )
                      }
                      className="rounded-lg p-2 text-slate-500 hover:bg-slate-200"
                      title="Actions"
                    >
                      <MoreVertical size={20} />
                    </button>

                    {openMenu === notice._id && (
                      <div className="absolute right-0 top-10 z-20 w-44 rounded-lg border border-slate-200 bg-white p-1 shadow-xl">
                        {notice.status === "draft" && (
                          <button
                            onClick={() => publishNotice(notice._id)}
                            className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm font-medium text-green-700 hover:bg-green-50"
                          >
                            <Send size={15} />
                            Publish Notice
                          </button>
                        )}

                        <button
                          onClick={() => setOpenMenu(null)}
                          className="flex w-full items-center gap-2 rounded-md px-3 py-2 text-left text-sm text-slate-600 hover:bg-slate-100"
                        >
                          <X size={15} />
                          Close Menu
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Create Notice Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 sm:p-5">
          <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white p-5">
              <div>
                <h2 className="text-lg font-bold text-slate-800">
                  Create New Notice
                </h2>
                <p className="text-xs text-slate-500">
                  Notice will be saved as a draft first.
                </p>
              </div>

              <button
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={createNotice} className="space-y-5 p-5">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Notice Title *
                </label>
                <input
                  type="text"
                  required
                  maxLength={150}
                  value={form.title}
                  onChange={(e) =>
                    setForm({ ...form, title: e.target.value })
                  }
                  placeholder="Enter notice title"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Notice Content *
                </label>
                <textarea
                  required
                  rows={5}
                  maxLength={5000}
                  value={form.content}
                  onChange={(e) =>
                    setForm({ ...form, content: e.target.value })
                  }
                  placeholder="Write your notice here..."
                  className="w-full resize-y rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Category
                  </label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  >
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category.charAt(0).toUpperCase() + category.slice(1)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={form.expiresAt}
                    onChange={(e) =>
                      setForm({ ...form, expiresAt: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Target Audience *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {audiences.map((audience) => (
                    <label
                      key={audience.value}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-3 text-sm hover:bg-slate-50"
                    >
                      <input
                        type="checkbox"
                        checked={form.targetAudience.includes(audience.value)}
                        onChange={() => handleAudienceChange(audience.value)}
                        className="h-4 w-4 accent-blue-600"
                      />
                      {audience.label}
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <div className="mb-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Departments
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    No department selected means notice applies to all departments.
                  </p>
                </div>

                {departments.length === 0 ? (
                  <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-700">
                    No departments found.
                  </p>
                ) : (
                  <div className="grid max-h-40 grid-cols-1 gap-2 overflow-y-auto rounded-lg border border-slate-200 p-3 sm:grid-cols-2">
                    {departments.map((department) => (
                      <label
                        key={department._id}
                        className="flex cursor-pointer items-center gap-2 text-sm text-slate-700"
                      >
                        <input
                          type="checkbox"
                          checked={form.departmentIds.includes(department._id)}
                          onChange={() =>
                            handleDepartmentChange(department._id)
                          }
                          className="h-4 w-4 accent-blue-600"
                        />
                        {department.name} ({department.code})
                      </label>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-4 sm:flex-row">
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(false);
                    resetForm();
                  }}
                  className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Plus size={17} />
                      Save as Draft
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
