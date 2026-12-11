
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  Bell,
  UserRound,
  LogOut,
  Menu,
  X,
  Check,
  CheckCheck,
  GraduationCap,
  BellRing,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "@/lib/api";

const menuItems = [
  {
    name: "Dashboard",
    path: "/faculty/dashboard",
    icon: LayoutDashboard,
  },
  {
    name: "Assigned Complaints",
    path: "/faculty/complaints",
    icon: ClipboardList,
  },
  {
    name: "Notices",
    path: "/faculty/notices",
    icon: BellRing,
  },
];

export default function FacultyLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const notificationRef = useRef(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationLoading, setNotificationLoading] = useState(false);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  const activeItem = menuItems.find(
    (item) =>
      pathname === item.path || pathname.startsWith(item.path + "/")
  );

  useEffect(() => {
    const fetchLayoutData = async () => {
      try {
        const [userResponse, notificationResponse] = await Promise.all([
          api.get("/auth/me"),
          api.get("/notifications"),
        ]);

        setUser(userResponse.data.user || null);
        setNotifications(
          notificationResponse.data.notifications || []
        );
      } catch (error) {
        console.error("Faculty layout data error:", error);
      }
    };

    fetchLayoutData();
  }, []);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setShowNotifications(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const markAsRead = async (id) => {
    try {
      setNotificationLoading(true);

      await api.patch(`/notifications/${id}/read`);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification._id === id
            ? { ...notification, isRead: true }
            : notification
        )
      );
    } catch (error) {
      Swal.fire("Error", "Unable to update notification.", "error");
    } finally {
      setNotificationLoading(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      setNotificationLoading(true);

      await api.patch("/notifications/mark-all-read");

      setNotifications((previous) =>
        previous.map((notification) => ({
          ...notification,
          isRead: true,
        }))
      );
    } catch (error) {
      Swal.fire("Error", "Unable to update notifications.", "error");
    } finally {
      setNotificationLoading(false);
    }
  };

  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "question",
      showCancelButton: true,
      confirmButtonText: "Yes, Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await api.post("/auth/logout");
      router.replace("/");
    } catch (error) {
      Swal.fire("Error", "Unable to logout. Please try again.", "error");
    }
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
    });
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 z-50 flex h-screen w-[260px] flex-col bg-[#101d38] text-white transition-transform duration-300 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } md:translate-x-0`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-500 p-2">
              <GraduationCap size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold">CampusCare</h1>
              <p className="text-xs text-blue-200">Faculty Portal</p>
            </div>
          </div>

          <button
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-2 hover:bg-white/10 md:hidden"
          >
            <X size={21} />
          </button>
        </div>

        <div className="px-5 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Faculty Menu
          </p>

          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.path ||
                pathname.startsWith(item.path + "/");

              return (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                    isActive
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-slate-300 hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon size={19} />
                  {item.name}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto border-t border-white/10 p-5">
          <div className="mb-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-600 font-bold">
              {user?.name?.charAt(0)?.toUpperCase() || "F"}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.name || "Faculty"}
              </p>
              <p className="truncate text-xs text-slate-400">
                Faculty Account
              </p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="min-h-screen min-w-0 md:pl-[260px]">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white px-4 shadow-sm sm:px-7">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            >
              <Menu size={23} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-800 sm:text-xl">
                {activeItem?.name || "Faculty Portal"}
              </h2>
              <p className="hidden text-xs text-slate-500 sm:block">
                CampusCare Faculty Dashboard
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5">
            {/* Notifications */}
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setShowNotifications((previous) => !previous)}
                className="relative rounded-xl p-2.5 text-slate-600 transition hover:bg-slate-100"
              >
                <Bell size={21} />

                {unreadCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
                    {unreadCount > 9 ? "9+" : unreadCount}
                  </span>
                )}
              </button>

              {showNotifications && (
                <div className="absolute right-0 top-14 z-50 w-[320px] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl sm:w-[380px]">
                  <div className="flex items-center justify-between border-b border-slate-100 p-4">
                    <div>
                      <h3 className="font-bold text-slate-800">
                        Notifications
                      </h3>
                      <p className="text-xs text-slate-500">
                        {unreadCount} unread notifications
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          onClick={markAllAsRead}
                          disabled={notificationLoading}
                          title="Mark all as read"
                          className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                        >
                          <CheckCheck size={18} />
                        </button>
                      )}

                      <button
                        onClick={() => setShowNotifications(false)}
                        className="rounded-lg p-2 text-slate-400 hover:bg-slate-100"
                      >
                        <X size={18} />
                      </button>
                    </div>
                  </div>

                  <div className="max-h-[380px] overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="p-8 text-center">
                        <Bell size={30} className="mx-auto mb-2 text-slate-300" />
                        <p className="text-sm text-slate-500">
                          No notifications yet
                        </p>
                      </div>
                    ) : (
                      notifications.map((notification) => (
                        <div
                          key={notification._id}
                          className={`border-b border-slate-100 p-4 ${
                            !notification.isRead ? "bg-blue-50/50" : ""
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div className="mt-1 rounded-full bg-blue-100 p-2 text-blue-600">
                              <BellRing size={15} />
                            </div>

                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-semibold text-slate-800">
                                {notification.title}
                              </p>
                              <p className="mt-1 text-xs leading-relaxed text-slate-600">
                                {notification.message}
                              </p>
                              <div className="mt-2 flex items-center justify-between">
                                <span className="text-[11px] text-slate-400">
                                  {formatDate(notification.createdAt)}
                                </span>

                                {!notification.isRead && (
                                  <button
                                    onClick={() =>
                                      markAsRead(notification._id)
                                    }
                                    disabled={notificationLoading}
                                    className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-800"
                                  >
                                    <Check size={13} />
                                    Mark as read
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div className="flex items-center gap-2 border-l border-slate-200 pl-3 sm:gap-3 sm:pl-5">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700">
                {user?.name?.charAt(0)?.toUpperCase() || "F"}
              </div>

              <div className="hidden sm:block">
                <p className="max-w-[130px] truncate text-sm font-semibold text-slate-800">
                  {user?.name || "Faculty"}
                </p>
                <p className="text-xs text-slate-500">Faculty</p>
              </div>
            </div>
          </div>
        </header>

        <main className="min-h-[calc(100vh-80px)] min-w-0 p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
