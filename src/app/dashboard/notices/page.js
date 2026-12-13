
"use client";

import { useEffect, useRef, useState } from "react";
import {
  BellRing,
  FileText,
  CalendarDays,
  CheckCircle2,
  ArrowLeft,
  Bell,
  UserRound,
  X,
  Check,
  CheckCheck,
} from "lucide-react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";

export default function StudentNoticesPage() {
  const router = useRouter();
  const notificationRef = useRef(null);

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // User state
  const [user, setUser] = useState({ name: "Student" });

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Fetch Notices
  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await api.get("/notices");
        setNotices(response.data.notices || []);
      } catch (err) {
        console.error("Notice fetch error:", err);
        setError(
          err.response?.data?.message || "Notices load nahi ho sake."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchNotices();
  }, []);

  // Fetch User and Notifications
  useEffect(() => {
    const fetchHeaderData = async () => {
      try {
        const [userResponse, notificationResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/notifications"),
        ]);

        setUser(userResponse.data.user || { name: "Student" });
        setNotifications(notificationResponse.data.notifications || []);
      } catch (error) {
        console.error("Header data fetch error:", error);
      } finally {
        setNotificationsLoading(false);
      }
    };

    fetchHeaderData();
  }, []);

  // Close notification dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleNotificationToggle = () => {
    setShowNotifications((prev) => !prev);
  };

  // Mark One Notification as Read
  const handleMarkAsRead = async (id) => {
    try {
      setNotificationActionLoading(true);

      await api.patch(`/notifications/${id}/read`);

      setNotifications((prev) =>
        prev.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      console.error("Mark notification as read error:", error);
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Mark All Notifications as Read
  const handleMarkAllAsRead = async () => {
    try {
      setNotificationActionLoading(true);

      await api.patch("/notifications/mark-all-read");

      setNotifications((prev) =>
        prev.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (error) {
      console.error("Mark all notifications as read error:", error);
    } finally {
      setNotificationActionLoading(false);
    }
  };

  const formatNotificationDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Dashboard Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between px-5 sm:px-8">
          <div>
            <p className="text-xs font-medium text-slate-400">
              Student Portal / Overview
            </p>
            <h2 className="text-lg font-bold text-slate-900">
              Dashboard
            </h2>
          </div>

          <div className="flex items-center gap-3">

            {/* Notification Bell */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={handleNotificationToggle}
                aria-label="Notifications"
                aria-expanded={showNotifications}
                className={`relative rounded-xl border p-2.5 transition ${
                  showNotifications
                    ? "border-blue-200 bg-blue-50 text-blue-700"
                    : "border-slate-200 text-slate-500 hover:bg-slate-50"
                }`}
              >
                <Bell size={19} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-red-600 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 99 ? "99+" : unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Dropdown */}
              {showNotifications && (
                <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 sm:w-96">

                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-4">
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-slate-900">
                          Notifications
                        </h3>

                        {unreadCount > 0 && (
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                            {unreadCount} New
                          </span>
                        )}
                      </div>

                      <p className="mt-1 text-xs text-slate-500">
                        Stay updated with campus activities
                      </p>
                    </div>

                    <button
                      onClick={() => setShowNotifications(false)}
                      className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                      aria-label="Close notifications"
                    >
                      <X size={17} />
                    </button>
                  </div>

                  {/* Mark All as Read */}
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                    <span className="text-xs font-medium text-slate-500">
                      Recent updates
                    </span>

                    <button
                      onClick={handleMarkAllAsRead}
                      disabled={
                        unreadCount === 0 || notificationActionLoading
                      }
                      className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition hover:text-blue-900 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <CheckCheck size={14} />
                      Mark all as read
                    </button>
                  </div>

                  {/* Notification List */}
                  <div className="max-h-[380px] overflow-y-auto">
                    {notificationsLoading ? (
                      <div className="flex flex-col items-center py-10">
                        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
                        <p className="mt-3 text-xs text-slate-500">
                          Loading notifications...
                        </p>
                      </div>
                    ) : notifications.length === 0 ? (
                      <div className="flex flex-col items-center px-5 py-10 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                          <BellRing size={25} />
                        </div>

                        <h4 className="mt-4 text-sm font-bold text-slate-800">
                          No notifications yet
                        </h4>

                        <p className="mt-1 text-xs text-slate-500">
                          You&apos;re all caught up. New updates will appear here.
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification._id}
                          className={`border-b border-slate-100 px-4 py-4 transition last:border-b-0 ${
                            notification.isRead
                              ? "bg-white"
                              : "bg-blue-50/60"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                notification.isRead
                                  ? "bg-slate-100 text-slate-500"
                                  : "bg-blue-100 text-blue-700"
                              }`}
                            >
                              <Bell size={17} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <div className="flex items-start justify-between gap-2">
                                <h4
                                  className={`text-sm ${
                                    notification.isRead
                                      ? "font-medium text-slate-700"
                                      : "font-bold text-slate-900"
                                  }`}
                                >
                                  {notification.title}
                                </h4>

                                {!notification.isRead && (
                                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                                )}
                              </div>

                              <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                                {notification.message}
                              </p>

                              <div className="mt-2 flex items-center justify-between gap-2">
                                <span className="text-[10px] text-slate-400">
                                  {formatNotificationDate(
                                    notification.createdAt
                                  )}
                                </span>

                                {!notification.isRead && (
                                  <button
                                    onClick={() =>
                                      handleMarkAsRead(notification._id)
                                    }
                                    disabled={notificationActionLoading}
                                    className="flex shrink-0 items-center gap-1 text-[11px] font-semibold text-blue-700 transition hover:text-blue-900 disabled:opacity-50"
                                  >
                                    <Check size={13} />
                                    Mark as read
                                  </button>
                                )}

                                {notification.isRead && (
                                  <span className="flex items-center gap-1 text-[10px] font-medium text-emerald-600">
                                    <CheckCheck size={13} />
                                    Read
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center">
                    <p className="text-[11px] font-medium text-slate-500">
                      CampusCare AI · Student Notifications
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* User Profile */}
            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <UserRound size={19} />
              </div>

              <div>
                <p className="text-sm font-semibold text-slate-800">
                  {user.name}
                </p>
                <p className="text-xs text-slate-500">Student</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Notices Content */}
      <div className="p-4 sm:p-6 lg:p-8">
        <div className="mx-auto max-w-7xl">

          <button
            onClick={() => router.push("/dashboard")}
            className="mb-6 flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to Dashboard
          </button>

          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <div className="mb-2 flex items-center gap-2 text-blue-600">
                <BellRing size={22} />
                <span className="text-sm font-semibold">
                  CampusCare Updates
                </span>
              </div>

              <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
                Campus Notices
              </h1>

              <p className="mt-2 text-sm text-slate-500">
                Important announcements from your college.
              </p>
            </div>

            <div className="flex items-center gap-4 rounded-xl border border-blue-100 bg-blue-50 px-8 py-3">
              <p className="text-sm font-medium text-blue-600">
                Published Notices
              </p>
              <p className="text-2xl font-bold text-blue-700">
                {notices.length}
              </p>
            </div>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center">
              <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
              <p className="mt-4 text-sm text-slate-500">
                Loading notices...
              </p>
            </div>
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
              <p className="font-medium text-red-600">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Try Again
              </button>
            </div>
          ) : notices.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white px-5 py-16 text-center">
              <FileText size={42} className="mx-auto text-slate-300" />
              <h2 className="mt-4 font-semibold text-slate-800">
                No notices available
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                New college announcements will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {notices.map((notice) => (
                <article
                  key={notice._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:shadow-md sm:p-6"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="text-lg font-bold text-slate-900">
                          {notice.title}
                        </h2>

                        <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold capitalize text-blue-700">
                          {notice.category}
                        </span>
                      </div>
                    </div>

                    <span className="flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 size={13} />
                      Published
                    </span>
                  </div>

                  <p className="mt-4 whitespace-pre-wrap break-words text-sm leading-7 text-slate-600">
                    {notice.content}
                  </p>

                  <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1.5">
                      <CalendarDays size={14} />
                      Published: {formatDate(notice.publishedAt)}
                    </span>

                    {notice.expiresAt && (
                      <span className="flex items-center gap-1.5">
                        <CalendarDays size={14} />
                        Expires: {formatDate(notice.expiresAt)}
                      </span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
