"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  ClipboardList,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Bell,
  UserRound,
  ArrowUpRight,
  FileText,
  X,
  Bot,
  Check,
  CheckCheck,
  BellRing,
  BookOpen,
  FlaskConical,
  Trophy,
  Building2,
  CalendarDays,
  Megaphone,
  GraduationCap,
  ArrowRight,
  Sparkles,
  Laptop,
  Users,
  Lightbulb,
  Music,
  Heart,
  Microscope,
  Target,
  BookMarked,
  Image as ImageIcon,
} from "lucide-react";

import api, { isAuthError } from "@/lib/api";
import { complaintService } from "@/services/complaintService";
import { notificationService } from "@/services/notificationService";

// Campus facilities

const campusFacilities = [
  {
    title: "Modern Library",
    description:
      "A peaceful learning environment with books, journals and research resources.",
    image:
      "https://images.unsplash.com/photo-1507842217343-583bb7270b66?w=1000&q=85",
    icon: BookOpen,
    tag: "Learning",
  },
  {
    title: "Science Laboratories",
    description:
      "Explore practical learning, experiments and scientific innovation.",
    image:
      "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1000&q=85",
    icon: FlaskConical,
    tag: "Innovation",
  },
  {
    title: "Sports Facilities",
    description:
      "Stay active, participate in sports and develop teamwork skills.",
    image:
      "https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=1000&q=85",
    icon: Trophy,
    tag: "Sports",
  },
  {
    title: "Campus Spaces",
    description:
      "Discover welcoming spaces to connect, collaborate and grow.",
    image:
      "https://images.unsplash.com/photo-1562774053-701939374585?w=1000&q=85",
    icon: Building2,
    tag: "Campus",
  },
];

// Campus gallery

const campusGallery = [
  {
    title: "Beautiful Campus",
    category: "Campus Environment",
    image:
      "https://images.unsplash.com/photo-1564981797816-1043664bf78d?w=1100&q=85",
    className: "md:col-span-2 md:row-span-2",
  },
  {
    title: "Learning Together",
    category: "Student Learning",
    image:
      "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=900&q=85",
    className: "",
  },
  {
    title: "Knowledge & Research",
    category: "Academic Spaces",
    image:
      "https://images.unsplash.com/photo-1521587760476-6c12a4b040da?w=900&q=85",
    className: "",
  },
];

// Student life activities

const studentLife = [
  {
    title: "Clubs & Communities",
    description:
      "Connect with students, explore interests and participate in communities.",
    icon: Users,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Cultural Activities",
    description:
      "Celebrate creativity through cultural events, music and performances.",
    icon: Music,
    color: "bg-purple-50 text-purple-700",
  },
  {
    title: "Sports & Wellness",
    description:
      "Build healthy habits, teamwork and confidence through activities.",
    icon: Heart,
    color: "bg-rose-50 text-rose-700",
  },
  {
    title: "Ideas & Innovation",
    description:
      "Discover new ideas, develop skills and explore creative thinking.",
    icon: Lightbulb,
    color: "bg-amber-50 text-amber-700",
  },
];

// Academic resources

const academicResources = [
  {
    title: "Learning Resources",
    description:
      "Explore knowledge, reading materials and useful learning resources.",
    icon: BookMarked,
    color: "bg-blue-50 text-blue-700",
  },
  {
    title: "Research & Labs",
    description:
      "Discover practical learning, experimentation and research activities.",
    icon: Microscope,
    color: "bg-violet-50 text-violet-700",
  },
  {
    title: "Digital Learning",
    description:
      "Build digital skills and explore technology-driven learning.",
    icon: Laptop,
    color: "bg-emerald-50 text-emerald-700",
  },
  {
    title: "Career Development",
    description:
      "Focus on skills, personal growth and future career opportunities.",
    icon: Target,
    color: "bg-orange-50 text-orange-700",
  },
];

export default function StudentDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const [complaints, setComplaints] = useState([]);
  const [complaintsLoading, setComplaintsLoading] = useState(true);

  // Notification states
  const [notifications, setNotifications] = useState([]);
  const [notificationsLoading, setNotificationsLoading] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notificationActionLoading, setNotificationActionLoading] =
    useState(false);

  // Notice states
  const [notices, setNotices] = useState([]);
  const [noticesLoading, setNoticesLoading] = useState(true);

  const notificationRef = useRef(null);

  const unreadCount = notifications.filter(
    (notification) => !notification.isRead
  ).length;

  // Fetch campus notices

  useEffect(() => {
    const fetchNotices = async () => {
      try {
        setNoticesLoading(true);

        const response = await api.get("/notices");
        setNotices(response.data.notices || []);
      } catch (error) {
        console.error("Notice fetch error:", error);
        setNotices([]);
      } finally {
        setNoticesLoading(false);
      }
    };

    fetchNotices();
  }, []);

  // Fetch notifications

  const fetchNotifications = async () => {
    try {
      setNotificationsLoading(true);

      const response = await notificationService.getNotifications();
      setNotifications(response.notifications || []);
    } catch (error) {
      console.error("Notification fetch error:", error);
    } finally {
      setNotificationsLoading(false);
    }
  };

  useEffect(() => {
    Promise.resolve().then(fetchNotifications);
  }, []);

  // Close notification dropdown when clicking outside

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

  // Mark a notification as read

  const handleMarkAsRead = async (id) => {
    try {
      setNotificationActionLoading(true);

      await notificationService.markAsRead(id);

      setNotifications((prev) =>
        prev.map((item) =>
          item._id === id
            ? {
                ...item,
                isRead: true,
                readAt: new Date().toISOString(),
              }
            : item
        )
      );
    } catch (error) {
      console.error("Mark as read error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to update",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Mark all notifications as read

  const handleMarkAllAsRead = async () => {
    if (unreadCount === 0 || notificationActionLoading) return;

    try {
      setNotificationActionLoading(true);

      await notificationService.markAllAsRead();

      const readTime = new Date().toISOString();

      setNotifications((prev) =>
        prev.map((item) => ({
          ...item,
          isRead: true,
          readAt: item.readAt || readTime,
        }))
      );
    } catch (error) {
      console.error("Mark all as read error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to update",
        text: error.response?.data?.message || "Please try again.",
        confirmButtonColor: "#1d4ed8",
      });
    } finally {
      setNotificationActionLoading(false);
    }
  };

  // Toggle notification dropdown

  const handleNotificationToggle = () => {
    const nextState = !showNotifications;

    setShowNotifications(nextState);

    if (nextState) {
      fetchNotifications();
    }
  };

  // Format notification date

  const formatNotificationDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Fetch student dashboard data

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const userResponse = await api.get("/auth/me");

        const currentUser =
          userResponse.data.user ||
          userResponse.data.data?.user ||
          userResponse.data.data ||
          userResponse.data;

        setUser(currentUser);

        try {
          const complaintResponse =
            await complaintService.getMyComplaints();

          setComplaints(complaintResponse.complaints || []);
        } catch (error) {
          console.error("Complaints fetch error:", error);
          setComplaints([]);
        } finally {
          setComplaintsLoading(false);
        }
      } catch (error) {
        console.error("Dashboard authentication error:", error);

        // Only a real authentication/authorisation failure signs the user out.
        if (isAuthError(error)) {
          router.replace("/");
          return;
        }

        setLoadError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [router]);

  // Format complaint status

  const getStatusStyle = (status) => {
    switch (status) {
      case "resolved":
        return "bg-emerald-50 text-emerald-700";

      case "in_progress":
        return "bg-violet-50 text-violet-700";

      case "rejected":
        return "bg-red-50 text-red-700";

      default:
        return "bg-amber-50 text-amber-700";
    }
  };

  const formatStatus = (status) => {
    return status?.replaceAll("_", " ") || "Pending";
  };

  const formatCategory = (category) => {
    return category?.replaceAll("_", " ") || "Other";
  };

  // Format notice date

  const formatNoticeDate = (date) => {
    if (!date) return "Campus announcement";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "Campus announcement";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  // Get notice description

  const getNoticeDescription = (notice) => {
    return (
      notice.description ||
      notice.content ||
      notice.message ||
      "Open this announcement to view more information."
    );
  };

  // Show loading screen

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />

          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle size={34} className="mx-auto text-amber-500" />

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Unable to load your dashboard
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We could not reach the CampusCare server. You are still signed in -
            please try again.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-[#174a91] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#103b78]"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.name?.split(" ")[0] || "Student";

  // Calculate complaint statistics

  const stats = [
    {
      title: "Total Complaints",
      value: complaints.length,
      detail: "All submitted complaints",
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
      border: "border-blue-100",
    },
    {
      title: "Pending",
      value: complaints.filter((c) => c.status === "pending").length,
      detail: "Waiting for review",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
      border: "border-amber-100",
    },
    {
      title: "In Progress",
      value: complaints.filter((c) => c.status === "in_progress").length,
      detail: "Currently being handled",
      icon: AlertCircle,
      color: "bg-violet-50 text-violet-600",
      border: "border-violet-100",
    },
    {
      title: "Resolved",
      value: complaints.filter((c) => c.status === "resolved").length,
      detail: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
      border: "border-emerald-100",
    },
  ];

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-slate-50 text-slate-800">
      {/* Header */}

      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-[76px] w-full max-w-[1600px] items-center justify-between px-4 sm:px-8 lg:px-12">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-700 text-white shadow-sm">
              <GraduationCap size={25} />
            </div>

            <div>
              <h2 className="text-lg font-extrabold tracking-tight text-slate-900">
                CampusCare
              </h2>

              <p className="text-[11px] font-medium text-slate-500">
                Student Portal
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Notifications */}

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

              {/* Notification dropdown */}

              {showNotifications && (
                <div className="absolute right-0 top-full z-50 mt-3 w-[min(360px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl shadow-slate-900/10 sm:w-96">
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
                      CampusCare · Student Notifications
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Student profile */}

            <div className="hidden items-center gap-3 border-l border-slate-200 pl-4 sm:flex">
              <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-blue-700">
                <UserRound size={19} />
              </div>

              <div>
                <p className="max-w-[150px] truncate text-sm font-semibold text-slate-800">
                  {user.name}
                </p>

                <p className="text-xs text-slate-500">Student</p>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}

      <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-8 sm:py-10 lg:px-12 lg:py-12">
        {/* Hero section */}

        <section className="relative isolate min-h-[390px] overflow-hidden rounded-3xl bg-slate-900 shadow-xl sm:min-h-[420px]">
          <img
            src="https://images.unsplash.com/photo-1562774053-701939374585?w=1800&q=90"
            alt="University campus"
            className="absolute inset-0 -z-20 h-full w-full object-cover"
          />

          <div className="absolute inset-0 -z-10 bg-gradient-to-r from-slate-950/90 via-blue-950/75 to-blue-900/25" />

          <div className="relative flex min-h-[390px] items-center px-6 py-10 sm:min-h-[420px] sm:px-10 lg:px-14">
            <div className="max-w-2xl">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100 backdrop-blur-sm">
                <Sparkles size={14} />
                Your Campus. Your Community.
              </div>

              <p className="text-sm font-semibold text-blue-200">
                WELCOME TO CAMPUSCARE
              </p>

              <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-4xl lg:text-5xl">
                Hello, {firstName}!
                <br />
                <span className="text-blue-200">
                  Your campus journey starts here.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-sm leading-7 text-slate-200 sm:text-base">
                Stay connected with campus updates, explore student
                facilities, raise concerns and make your college experience
                better.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <button
                  onClick={() => router.push("/dashboard/submit-complaint")}
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-blue-50"
                >
                  <PlusCircle size={18} />
                  Submit a Complaint
                  <ArrowUpRight size={17} />
                </button>

                <button
                  onClick={() => router.push("/dashboard/ai-chat")}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white backdrop-blur-sm transition hover:bg-white/20"
                >
                  <Bot size={18} />
                  Ask AI Assistant
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Campus introduction */}

        <section className="mt-12 grid gap-6 lg:grid-cols-[1.35fr_0.65fr]">
          <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-sm sm:p-10">
            <div className="flex items-center gap-2 text-blue-700">
              <GraduationCap size={22} />

              <span className="text-xs font-bold uppercase tracking-[0.18em]">
                Campus Life
              </span>
            </div>

            <h2 className="mt-4 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Learn, Explore and Grow
            </h2>

            <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-600 sm:text-base sm:leading-8">
              College life is about more than classrooms. Explore learning
              spaces, participate in activities, connect with your community
              and make the most of your student journey. CampusCare brings
              useful campus information and student services together.
            </p>

            <div className="mt-7 flex flex-wrap gap-3">
              <span className="rounded-lg bg-blue-50 px-4 py-2.5 text-xs font-bold text-blue-700">
                Learning
              </span>

              <span className="rounded-lg bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-700">
                Innovation
              </span>

              <span className="rounded-lg bg-violet-50 px-4 py-2.5 text-xs font-bold text-violet-700">
                Community
              </span>

              <span className="rounded-lg bg-amber-50 px-4 py-2.5 text-xs font-bold text-amber-700">
                Growth
              </span>
            </div>
          </div>

          <div className="relative flex flex-col justify-between overflow-hidden rounded-3xl bg-gradient-to-br from-blue-800 to-indigo-900 p-7 text-white shadow-lg sm:p-9">
            <div className="absolute -right-12 -top-12 h-52 w-52 rounded-full border-[30px] border-white/10" />

            <div className="relative">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/15">
                <Megaphone size={27} />
              </div>

              <h3 className="mt-6 text-2xl font-bold">Stay Informed</h3>

              <p className="mt-3 text-sm leading-7 text-blue-100">
                Keep track of important announcements and updates from your
                campus.
              </p>
            </div>

            <button
              onClick={() =>
                document
                  .getElementById("campus-notices")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="relative mt-7 inline-flex w-fit items-center gap-2 text-sm font-bold text-white transition hover:gap-3 hover:text-blue-200"
            >
              Explore Notices
              <ArrowRight size={17} />
            </button>
          </div>
        </section>

        

        {/* Campus photo gallery */}

        <section className="mt-16">
          <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                A Glimpse of Campus
              </p>

              <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Explore Campus Life
              </h2>

              <p className="mt-2 text-sm leading-6 text-slate-500">
                Discover the spaces and experiences that make campus life
                special.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <ImageIcon size={17} />
              Campus Gallery
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:grid-rows-2">
            {campusGallery.map((item) => (
              <article
                key={item.title}
                className={`group relative min-h-[220px] overflow-hidden rounded-2xl bg-slate-900 ${item.className}`}
              >
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  className="absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-110"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />

                <div className="absolute bottom-0 left-0 p-5 sm:p-6">
                  <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-blue-200">
                    {item.category}
                  </p>

                  <h3 className="mt-2 text-lg font-bold text-white sm:text-xl">
                    {item.title}
                  </h3>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Campus facilities */}

        <section className="mt-16">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Explore Your Campus
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Campus Facilities
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Spaces that support learning, creativity and student life.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {campusFacilities.map((facility) => {
              const Icon = facility.icon;

              return (
                <article
                  key={facility.title}
                  className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition duration-300 hover:-translate-y-1.5 hover:shadow-xl"
                >
                  <div className="relative h-52 overflow-hidden">
                    <img
                      src={facility.image}
                      alt={facility.title}
                      loading="lazy"
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />

                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/50 to-transparent" />

                    <span className="absolute left-4 top-4 rounded-full border border-white/30 bg-white/90 px-3 py-1.5 text-[10px] font-bold text-slate-700 backdrop-blur">
                      {facility.tag}
                    </span>

                    <div className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-700 shadow-lg">
                      <Icon size={22} />
                    </div>
                  </div>

                  <div className="p-6">
                    <h3 className="text-base font-bold text-slate-900">
                      {facility.title}
                    </h3>

                    <p className="mt-2 text-xs leading-6 text-slate-500">
                      {facility.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Student life */}

        <section className="mt-16 overflow-hidden rounded-3xl bg-white shadow-sm">
          <div className="grid lg:grid-cols-[0.85fr_1.15fr]">
            <div className="relative min-h-[300px] overflow-hidden bg-slate-900 lg:min-h-full">
              <img
                src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=1200&q=85"
                alt="Students enjoying campus life"
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover"
              />

              <div className="absolute inset-0 bg-gradient-to-t from-blue-950/80 via-blue-950/10 to-transparent" />

              <div className="absolute bottom-0 left-0 p-7 text-white sm:p-10">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-200">
                  Beyond Academics
                </p>

                <h2 className="mt-3 text-3xl font-extrabold sm:text-4xl">
                  Make Every
                  <br />
                  Moment Count.
                </h2>

                <p className="mt-4 max-w-sm text-sm leading-6 text-blue-100">
                  Learn new skills, discover your interests and create
                  memorable experiences throughout your college journey.
                </p>
              </div>
            </div>

            <div className="p-7 sm:p-10">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                Student Experience
              </p>

              <h2 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                Discover Student Life
              </h2>

              <p className="mt-3 text-sm leading-7 text-slate-500">
                College is a place to build friendships, develop confidence
                and discover what inspires you.
              </p>

              <div className="mt-8 grid gap-6 sm:grid-cols-2">
                {studentLife.map((item) => {
                  const Icon = item.icon;

                  return (
                    <div key={item.title} className="flex items-start gap-4">
                      <div
                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${item.color}`}
                      >
                        <Icon size={22} />
                      </div>

                      <div>
                        <h3 className="text-sm font-bold text-slate-900">
                          {item.title}
                        </h3>

                        <p className="mt-1.5 text-xs leading-6 text-slate-500">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* Academic resources */}

        <section className="mt-16">
          <div className="mb-7">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
              Grow Your Knowledge
            </p>

            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Academic & Learning Resources
            </h2>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              Explore different ways to learn, improve your skills and grow.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {academicResources.map((resource) => {
              const Icon = resource.icon;

              return (
                <article
                  key={resource.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                >
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${resource.color}`}
                  >
                    <Icon size={23} />
                  </div>

                  <h3 className="mt-5 text-base font-bold text-slate-900">
                    {resource.title}
                  </h3>

                  <p className="mt-2 text-xs leading-6 text-slate-500">
                    {resource.description}
                  </p>
                </article>
              );
            })}
          </div>
        </section>

        {/* AI assistant */}

        <section className="relative mt-16 overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-950 via-blue-900 to-blue-700 p-7 text-white shadow-xl sm:p-10 lg:p-12">
          <div className="absolute -right-16 -top-20 h-72 w-72 rounded-full border-[38px] border-white/10" />

          <div className="absolute -bottom-24 right-1/4 h-64 w-64 rounded-full border-[35px] border-white/5" />

          <div className="relative flex flex-col justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-blue-100 backdrop-blur">
                <Sparkles size={16} />
                <span className="text-xs font-bold uppercase tracking-wider">
                  CampusCare AI
                </span>
              </div>

              <h2 className="mt-5 text-2xl font-extrabold leading-tight sm:text-3xl lg:text-4xl">
                Need help with something?
                <br />
                Ask your AI Assistant.
              </h2>

              <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
                Get help with campus-related questions and find information
                through your student assistant. Your AI companion is here to
                make your campus experience easier.
              </p>

              <div className="mt-6 flex flex-wrap gap-3 text-xs font-medium text-blue-100">
                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} />
                  Campus Questions
                </span>

                <span className="flex items-center gap-2">
                  <CheckCircle2 size={15} />
                  Learning Support
                </span>
              </div>
            </div>

            <div className="relative flex shrink-0 flex-col items-start gap-4 lg:items-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-white/20 bg-white/10 shadow-xl backdrop-blur">
                <Bot size={53} />
              </div>

              <button
                onClick={() => router.push("/dashboard/ai-chat")}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-bold text-blue-800 transition hover:-translate-y-1 hover:bg-blue-50 lg:w-auto"
              >
                Start a Conversation
                <ArrowUpRight size={18} />
              </button>
            </div>
          </div>
        </section>

        {/* Footer */}

        <footer className="mt-16 border-t border-slate-200 py-9">
          <div className="flex flex-col items-center justify-between gap-5 text-center sm:flex-row sm:text-left">
            <div>
              <div className="flex items-center justify-center gap-2 text-base font-extrabold text-slate-800 sm:justify-start">
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-700 text-white">
                  <GraduationCap size={20} />
                </div>

                CampusCare
              </div>

              <p className="mt-2 text-xs text-slate-400">
                Making campus experiences better together.
              </p>
            </div>

            <div className="text-xs leading-6 text-slate-400">
              <p>© 2026 CampusCare AI. All rights reserved.</p>
              <p>Student Portal</p>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
