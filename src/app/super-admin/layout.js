
"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  Bell,
  BellRing,
  Building2,
  GraduationCap,
  LayoutDashboard,
  Users,
  PlusCircle,
  Menu,
  X,
  LogOut,
  UserRound,
  Check,
  CheckCheck,
} from "lucide-react";

import api from "@/lib/api";

const menuItems = [
  {
    name: "Dashboard",
    path: "/super-admin",
    icon: LayoutDashboard,
  },
  {
    name: "Add College",
    path: "/super-admin/add-college",
    icon: PlusCircle,
  },
  {
    name: "Colleges",
    path: "/super-admin/colleges",
    icon: Building2,
  },
  {
    name: "Add Admin",
    path: "/super-admin/add-admin",
    icon: PlusCircle,
  },
  {
    name: "Admins",
    path: "/super-admin/admins",
    icon: Users,
  },
];

export default function SuperAdminLayout({ children }) {
  const pathname = usePathname();
  const notificationRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState({ name: "Super Admin" });

  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(true);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  const isLoginPage = pathname === "/super-admin/login";

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const activeItem = menuItems.find((item) => {
    if (item.path === "/super-admin") {
      return pathname === "/super-admin";
    }

    return (
      pathname === item.path ||
      pathname.startsWith(`${item.path}/`)
    );
  });

  // Fetch Profile and Notifications
  useEffect(() => {
    if (isLoginPage) return;

    const fetchLayoutData = async () => {
      try {
        const userResponse = await api.get("/auth/me");

        const loggedInUser =
          userResponse.data.user ||
          userResponse.data.data?.user ||
          userResponse.data.data ||
          userResponse.data;

        if (loggedInUser) {
          setUser(loggedInUser);
        }
      } catch (error) {
        console.error("Super Admin profile error:", error);
      }

      try {
        const notificationResponse = await api.get("/notifications");

        setNotifications(
          notificationResponse.data.notifications || []
        );
      } catch (error) {
        console.error("Super Admin notifications error:", error);
      } finally {
        setNotificationsLoading(false);
      }
    };

    fetchLayoutData();
  }, [isLoginPage]);

  // Close Notification Dropdown on Outside Click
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
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Format Notification Date
  const formatNotificationDate = (date) => {
    if (!date) return "Recently";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Logout
  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = "/";
    }
  };

  // Login Page Without Layout
  if (isLoginPage) {
    return children;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Overlay */}
      {sidebarOpen && (
        <div
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col bg-[#101d38] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        {/* Logo */}
        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-white/10 px-6">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-500">
            <GraduationCap size={25} />
          </div>

          <div className="flex-1">
            <h1 className="text-lg font-bold">CampusCare AI</h1>
            <p className="text-xs text-slate-400">
              Super Admin Panel
            </p>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="text-slate-400 md:hidden"
            aria-label="Close sidebar"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-2 overflow-y-auto px-4 py-6">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Platform Management
          </p>

          {menuItems.slice(0, 3).map((item) => {
            const Icon = item.icon;

            const isActive =
              item.path === "/super-admin"
                ? pathname === item.path
                : pathname === item.path ||
                  pathname.startsWith(`${item.path}/`);

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}

          <div className="mb-3 mt-7 px-3">
            <p className="text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
              Admin Management
            </p>
          </div>

          {menuItems.slice(3).map((item) => {
            const Icon = item.icon;

            const isActive =
              pathname === item.path ||
              pathname.startsWith(`${item.path}/`);

            return (
              <Link
                key={item.path}
                href={item.path}
                onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="shrink-0 border-t border-white/10 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut size={19} />
            Logout
          </button>

          <p className="mt-3 text-center text-[10px] text-slate-500">
            CampusCare AI · Super Admin
          </p>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-h-screen min-w-0 w-full md:pl-[260px]">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur-md">
          <div className="flex h-20 items-center justify-between px-5 sm:px-8">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarOpen(true)}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 md:hidden"
                aria-label="Open sidebar"
              >
                <Menu size={21} />
              </button>

              <div>
                <p className="text-xs font-medium text-slate-400">
                  Platform Administration
                </p>

                <h2 className="text-lg font-bold text-slate-900">
                  {activeItem?.name || "Super Admin Panel"}
                </h2>
              </div>
            </div>

            <div className="flex items-center gap-3">
              {/* Notifications */}
              <div className="relative" ref={notificationRef}>
                <button
                  onClick={() =>
                    setShowNotifications((prev) => !prev)
                  }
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
                          Stay updated with platform activities
                        </p>
                      </div>

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                        aria-label="Close notifications"
                      >
                        <X size={17} />
                      </button>
                    </div>

                    <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
                      <span className="text-xs font-medium text-slate-500">
                        Recent updates
                      </span>

                      <button
                        onClick={handleMarkAllAsRead}
                        disabled={
                          unreadCount === 0 || notificationActionLoading
                        }
                        className="flex items-center gap-1.5 text-xs font-semibold text-blue-700 disabled:opacity-40"
                      >
                        <CheckCheck size={14} />
                        Mark all as read
                      </button>
                    </div>

                    <div className="max-h-[380px] overflow-y-auto">
                      {notificationsLoading ? (
                        <div className="py-10 text-center text-xs text-slate-500">
                          Loading notifications...
                        </div>
                      ) : notifications.length === 0 ? (
                        <div className="flex flex-col items-center px-5 py-10 text-center">
                          <BellRing size={25} className="text-blue-600" />

                          <h4 className="mt-4 text-sm font-bold text-slate-800">
                            No notifications yet
                          </h4>

                          <p className="mt-1 text-xs text-slate-500">
                            You&apos;re all caught up.
                          </p>
                        </div>
                      ) : (
                        notifications.map((notification) => (
                          <div
                            key={notification._id}
                            className={`border-b border-slate-100 px-4 py-4 ${
                              notification.isRead
                                ? "bg-white"
                                : "bg-blue-50/60"
                            }`}
                          >
                            <div className="flex items-start gap-3">
                              <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                                <Bell size={17} />
                              </div>

                              <div className="min-w-0 flex-1">
                                <h4 className="text-sm font-bold text-slate-900">
                                  {notification.title}
                                </h4>

                                <p className="mt-1 break-words text-xs leading-5 text-slate-600">
                                  {notification.message}
                                </p>

                                <div className="mt-2 flex items-center justify-between gap-2">
                                  <span className="text-[10px] text-slate-400">
                                    {formatNotificationDate(
                                      notification.createdAt
                                    )}
                                  </span>

                                  {!notification.isRead ? (
                                    <button
                                      onClick={() =>
                                        handleMarkAsRead(notification._id)
                                      }
                                      disabled={notificationActionLoading}
                                      className="flex items-center gap-1 text-[11px] font-semibold text-blue-700 disabled:opacity-50"
                                    >
                                      <Check size={13} />
                                      Mark as read
                                    </button>
                                  ) : (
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
                        CampusCare AI · Super Admin Notifications
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Profile */}
              <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                  <UserRound size={19} />
                </div>

                <div>
                  <p className="text-sm font-semibold text-slate-800">
                    {user.name || "Super Admin"}
                  </p>

                  <p className="text-xs text-slate-500">
                    Platform Super Admin
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="min-h-[calc(100vh-80px)] p-5 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
