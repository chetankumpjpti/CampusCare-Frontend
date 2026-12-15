
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  ArrowLeft,
  Send,
  MessageSquare,
  FileText,
  Tag,
  AlertCircle,
  ShieldCheck,
  Bell,
  BellRing,
  X,
  CheckCheck,
  Check,
  UserRound,
} from "lucide-react";

import api from "@/lib/api";
import { complaintService } from "@/services/complaintService";

export default function SubmitComplaint() {
  const router = useRouter();
  const notificationRef = useRef(null);

  // A UUID generated once per page-load.  Retrying the same failed submission
  // sends the same key so the backend can return the original complaint
  // instead of creating a duplicate.  The key is replaced after a successful
  // submission so the next legitimate complaint is treated as a new request.
  const idempotencyKeyRef = useRef(
    typeof crypto !== "undefined" && crypto.randomUUID
      ? crypto.randomUUID()
      : null
  );

  const [formData, setFormData] = useState({
    title: "",
    category: "",
    description: "",
  });

  const [loading, setLoading] = useState(false);

  // User State
  const [user, setUser] = useState({ name: "Student" });

  // Notification States
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const categories = [
    { value: "classroom", label: "Classroom" },
    { value: "hostel", label: "Hostel" },
    { value: "library", label: "Library" },
    { value: "washroom", label: "Washroom" },
    { value: "electricity", label: "Electricity" },
    { value: "water", label: "Water" },
    { value: "other", label: "Other" },
  ];

  // Fetch User and Notifications
  const fetchHeaderData = async () => {
    try {
      const [userResponse, notificationResponse] = await Promise.all([
        api.get("/auth/me"),
        api.get("/notifications"),
      ]);

      setUser(userResponse.data.user || { name: "Student" });

      setNotifications(
        notificationResponse.data.notifications || []
      );
    } catch (error) {
      console.error("Header data fetch error:", error);
    } finally {
      setNotificationsLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(fetchHeaderData);
  }, []);

  // Close Dropdown on Outside Click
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

  // Mark Single Notification as Read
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

      Swal.fire({
        icon: "error",
        title: "Unable to Update",
        text:
          error.response?.data?.message ||
          "Notification update nahi ho saki.",
        confirmButtonColor: "#4f46e5",
      });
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
      console.error("Mark all notifications error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to Update",
        text:
          error.response?.data?.message ||
          "Notifications update nahi ho sakin.",
        confirmButtonColor: "#4f46e5",
      });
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

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      Swal.fire("Required", "Please enter complaint title.", "warning");
      return;
    }

    if (!formData.category) {
      Swal.fire("Required", "Please select a category.", "warning");
      return;
    }

    if (!formData.description.trim()) {
      Swal.fire("Required", "Please describe your complaint.", "warning");
      return;
    }

    if (formData.description.trim().length < 10) {
      Swal.fire(
        "Too Short",
        "Description must contain at least 10 characters.",
        "warning"
      );
      return;
    }

    try {
      setLoading(true);

      const response = await complaintService.createComplaint(
        {
          title: formData.title.trim(),
          category: formData.category,
          description: formData.description.trim(),
        },
        idempotencyKeyRef.current
      );

      // Regenerate the key so the form is fresh if the user submits again
      // in the same session (e.g. navigates back to this page).
      if (typeof crypto !== "undefined" && crypto.randomUUID) {
        idempotencyKeyRef.current = crypto.randomUUID();
      }

      await Swal.fire({
        title: "Complaint Submitted!",
        text:
          response.message ||
          "Your complaint has been submitted successfully.",
        icon: "success",
        confirmButtonColor: "#4f46e5",
      });

      router.push("/dashboard");
      router.refresh();
    } catch (error) {
      console.error("Complaint submission error:", error);

      Swal.fire({
        title: "Submission Failed",
        text:
          error.response?.data?.message ||
          "Unable to submit complaint. Please try again.",
        icon: "error",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">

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
                onClick={() => handleNotificationToggle()}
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

      {/* Main Content */}
      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">

        {/* Page Heading */}
        <div className="mb-8">
          <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700">
            <MessageSquare size={14} />
            Student Support
          </div>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Submit a Complaint
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            Share your concern with the college administration. Our team
            will review your complaint and take appropriate action.
          </p>
        </div>

        {/* Form Card */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="border-b border-slate-100 px-6 py-5 sm:px-8">
            <h3 className="text-lg font-bold text-slate-900">
              Complaint Details
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Please provide accurate information.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6 p-6 sm:p-8">

            {/* Title */}
            <div>
              <label
                htmlFor="title"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <FileText size={17} className="text-indigo-600" />
                Complaint Title
                <span className="text-red-500">*</span>
              </label>

              <input
                id="title"
                name="title"
                type="text"
                value={formData.title}
                onChange={handleChange}
                placeholder="Enter a short title for your complaint"
                maxLength={120}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />

              <p className="mt-1.5 text-right text-xs text-slate-400">
                {formData.title.length}/120
              </p>
            </div>

            {/* Category */}
            <div>
              <label
                htmlFor="category"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <Tag size={17} className="text-indigo-600" />
                Complaint Category
                <span className="text-red-500">*</span>
              </label>

              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              >
                <option value="">Select complaint category</option>

                {categories.map((category) => (
                  <option
                    key={category.value}
                    value={category.value}
                  >
                    {category.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Description */}
            <div>
              <label
                htmlFor="description"
                className="mb-2 flex items-center gap-2 text-sm font-semibold text-slate-700"
              >
                <MessageSquare size={17} className="text-indigo-600" />
                Complaint Description
                <span className="text-red-500">*</span>
              </label>

              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Explain your issue in detail. Include relevant information that can help us resolve it."
                rows={6}
                maxLength={2000}
                required
                className="w-full resize-none rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm leading-6 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
              />

              <p className="mt-1.5 text-right text-xs text-slate-400">
                {formData.description.length}/2000
              </p>
            </div>

            {/* Information */}
            <div className="flex gap-3 rounded-xl border border-amber-100 bg-amber-50 p-4">
              <AlertCircle
                size={20}
                className="mt-0.5 shrink-0 text-amber-600"
              />

              <div>
                <p className="text-sm font-semibold text-amber-900">
                  Before submitting
                </p>

                <p className="mt-1 text-xs leading-5 text-amber-800">
                  Please make sure your complaint details are correct.
                  Avoid submitting duplicate or misleading complaints.
                </p>
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => router.push("/dashboard")}
                disabled={loading}
                className="rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={loading}
                className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-7 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-100 transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send size={17} />
                    Submit Complaint
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Footer Note */}
        <div className="mt-5 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={15} />
          Your complaint will be securely submitted to your college.
        </div>
      </main>
    </div>
  );
}
