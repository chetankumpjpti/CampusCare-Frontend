
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  FileText,
  RefreshCw,
  Search,
  Bell,
  CalendarDays,
  Clock,
} from "lucide-react";

import api from "@/lib/api";

export default function FacultyNoticesPage() {
  const router = useRouter();

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  const fetchNotices = async () => {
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
          text: "This page is only for Faculty.",
        });

        router.replace("/");
        return;
      }

      const response = await api.get("/notices");
      setNotices(response.data.notices || []);
    } catch (error) {
      console.error("Faculty notices error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
      } else {
        Swal.fire({
          icon: "error",
          title: "Unable to Load Notices",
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
    fetchNotices();
  }, []);

  const formatText = (value) =>
    value?.replaceAll("_", " ") || "General";

  const filteredNotices = notices.filter((notice) => {
    const searchText = search.toLowerCase();

    const matchesSearch =
      notice.title?.toLowerCase().includes(searchText) ||
      notice.content?.toLowerCase().includes(searchText) ||
      notice.category?.toLowerCase().includes(searchText);

    const matchesCategory =
      selectedCategory === "all" ||
      notice.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-7 sm:px-6 lg:px-8">

        {/* Welcome Banner */}
        <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-700 p-6 text-white shadow-lg sm:p-8">
          <div className="relative z-10 max-w-xl">
            <p className="text-sm font-medium text-blue-100">
              Faculty Communication
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Department Notices
            </h1>

            <p className="mt-3 text-sm leading-6 text-blue-100">
              View important academic updates, examination schedules,
              events and announcements published by your department.
            </p>
          </div>

          <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
        </section>

        {/* Summary */}
        <section className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Total Notices
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                  {notices.length}
                </h3>
              </div>

              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Bell size={23} />
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-slate-500">
                  Showing Results
                </p>

                <h3 className="mt-2 text-3xl font-bold text-slate-900">
                  {filteredNotices.length}
                </h3>
              </div>

              <div className="rounded-xl bg-indigo-50 p-3 text-indigo-600">
                <FileText size={23} />
              </div>
            </div>
          </div>
        </section>

        {/* Search and Filters */}
        <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row">
            <div className="relative flex-1">
              <Search
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notices..."
                className="w-full rounded-xl border border-slate-200 py-3 pl-11 pr-4 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
              />
            </div>

            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 outline-none focus:border-blue-400"
            >
              <option value="all">All Categories</option>
              <option value="academic">Academic</option>
              <option value="examination">Examination</option>
              <option value="event">Event</option>
              <option value="holiday">Holiday</option>
              <option value="general">General</option>
              <option value="other">Other</option>
            </select>

            <button
              onClick={() => {
                setSearch("");
                setSelectedCategory("all");
              }}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50"
            >
              Clear Filter
            </button>
          </div>
        </section>

        {/* Notices List */}
        <section className="mt-8 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
            <div>
              <h2 className="font-bold text-slate-900">
                Published Department Notices
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Important announcements from your department
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchNotices}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700 disabled:opacity-50"
              >
                <RefreshCw
                  size={14}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>

              <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-bold text-blue-700">
                {filteredNotices.length} Notices
              </span>
            </div>
          </div>

          {loading ? (
            <div className="flex min-h-64 items-center justify-center">
              <RefreshCw
                size={30}
                className="animate-spin text-blue-600"
              />
            </div>
          ) : filteredNotices.length === 0 ? (
            <div className="flex flex-col items-center px-5 py-14 text-center">
              <FileText size={42} className="text-slate-300" />

              <h3 className="mt-4 font-bold text-slate-800">
                No notices found
              </h3>

              <p className="mt-2 max-w-md text-sm text-slate-500">
                Published department notices will appear here. Try
                changing your search or category filter.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredNotices.map((notice) => (
                <article
                  key={notice._id}
                  className="p-5 transition hover:bg-slate-50 sm:px-6"
                >
                  <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-bold text-slate-900">
                          {notice.title}
                        </h3>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                          {formatText(notice.category)}
                        </span>
                      </div>

                      <p className="mt-3 whitespace-pre-wrap text-sm leading-7 text-slate-600">
                        {notice.content}
                      </p>

                      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1.5">
                          <CalendarDays size={14} />
                          Published:{" "}
                          {notice.publishedAt
                            ? new Date(
                                notice.publishedAt
                              ).toLocaleDateString("en-IN")
                            : "Not available"}
                        </span>

                        <span className="inline-flex items-center gap-1.5">
                          <Clock size={14} />
                          Expires:{" "}
                          {notice.expiresAt
                            ? new Date(
                                notice.expiresAt
                              ).toLocaleDateString("en-IN")
                            : "No expiry"}
                        </span>
                      </div>

                      {notice.authorId?.name && (
                        <p className="mt-3 text-xs text-slate-400">
                          Published by: {notice.authorId.name}
                        </p>
                      )}
                    </div>

                    <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-bold text-emerald-700">
                      <Bell size={13} />
                      Published
                    </span>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        <footer className="py-8 text-center text-xs text-slate-400">
          © 2026 CampusCare AI. Faculty Portal.
        </footer>
      </div>
    </main>
  );
}
