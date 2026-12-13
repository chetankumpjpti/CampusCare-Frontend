
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  LayoutDashboard,
  Building2,
  LogOut,
  ArrowLeft,
  Mail,
  PlusCircle,
  Phone,
  MapPin,
  ShieldCheck,
  CalendarDays,
  Clock,
  RefreshCw,
  Menu,
  X,
  Hash,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function CollegeDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const pathname = usePathname();

  const collegeId = params.id;

  const [college, setCollege] = useState(null);
  const [loading, setLoading] = useState(true);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  // Fetch College Details
  const fetchCollegeDetails = useCallback(async () => {
    if (!collegeId) return;

    try {
      setLoading(true);

      const response = await api.get(`/colleges/${collegeId}`);

      const data =
        response.data.college ||
        response.data.data ||
        response.data;

      setCollege(data);
    } catch (error) {
      console.error("College details error:", error);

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
        title: "Unable to Load College",
        text:
          error.response?.data?.message ||
          "College details could not be loaded.",
        confirmButtonColor: "#4f46e5",
      }).then(() => {
        router.push("/super-admin/colleges");
      });
    } finally {
      setLoading(false);
    }
  }, [collegeId, router]);

  // Verify Super Admin First, Then Fetch Details
  useEffect(() => {
    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (user?.role !== "platform_super_admin") {
          await denyAccessAndRedirect(
            router,
            user,
            "platform_super_admin"
          );
          return;
        }

        await fetchCollegeDetails();
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      } finally {
        setCheckingAuth(false);
      }
    };

    verifyAdmin();
  }, [router, fetchCollegeDetails]);

  // Navigation
  const navigateTo = (route) => {
    setMobileMenu(false);
    router.push(route);
  };

  // Active Sidebar Styling
  const getNavClass = (route) => {
    const isActive =
      route === "/super-admin"
        ? pathname === "/super-admin"
        : pathname === route || pathname.startsWith(`${route}/`);

    return `mb-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm transition ${
      isActive
        ? "bg-indigo-50 font-semibold text-indigo-700"
        : "font-medium text-slate-500 hover:bg-slate-50 hover:text-slate-800"
    }`;
  };

  // Logout
  const handleLogout = async () => {
    const result = await Swal.fire({
      title: "Logout?",
      text: "Are you sure you want to logout?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Logout",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await api.post("/auth/logout");
      router.replace("/");
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Logout Failed",
        text: error.response?.data?.message || "Please try again.",
      });
    }
  };

  // College Initials
  const getInitials = (name) => {
    if (!name) return "CL";

    return name
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // Date Formatting
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Status Styling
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

  // Loading Screen
  if (checkingAuth) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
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
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Logo */}
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={24} />
            </div>

            <div>
              <h1 className="font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-400">
                Super Admin Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="text-slate-500 lg:hidden"
          >
            <X size={21} />
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 px-4 py-6">
          <p className="mb-4 px-3 text-xs font-bold uppercase tracking-wider text-slate-400">
            Management
          </p>

          <button
            onClick={() => navigateTo("/super-admin")}
            className={getNavClass("/super-admin")}
          >
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={() => navigateTo("/super-admin/add-college")}
            className={getNavClass("/super-admin/add-college")}
          >
            <PlusCircle size={19} />
            Add College
          </button>

          <button
            onClick={() => navigateTo("/super-admin/colleges")}
            className={getNavClass("/super-admin/colleges")}
          >
            <Building2 size={19} />
            Colleges
          </button>
        </div>

        {/* Logout */}
        <div className="border-t border-slate-100 p-4">
          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold text-red-600 transition hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="lg:pl-64">
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="text-slate-600 lg:hidden"
            >
              <Menu size={24} />
            </button>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                College Profile
              </h2>
              <p className="hidden text-xs text-slate-400 sm:block">
                College information and account details
              </p>
            </div>
          </div>

          <button
            onClick={fetchCollegeDetails}
            disabled={loading}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw
              size={18}
              className={loading ? "animate-spin" : ""}
            />
          </button>
        </header>

        <main className="mx-auto max-w-6xl p-5 sm:p-8">
          {/* Back Button */}
          <button
            onClick={() => navigateTo("/super-admin/colleges")}
            className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
          >
            <ArrowLeft size={18} />
            Back to Colleges
          </button>

          {/* Loading */}
          {loading ? (
            <div className="flex min-h-80 flex-col items-center justify-center">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
              <p className="mt-4 text-sm text-slate-400">
                Loading college profile...
              </p>
            </div>
          ) : college ? (
            <>
              {/* Profile Header */}
              <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="h-32 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500" />

                <div className="px-6 pb-6 sm:px-8">
                  <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                      <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-2xl font-bold text-indigo-700 shadow-sm">
                        {getInitials(college.name)}
                      </div>

                      <div className="pb-1">
                        <h1 className="text-2xl font-bold text-slate-900">
                          {college.name}
                        </h1>
                        <p className="mt-1 text-sm text-slate-500">
                          {college.email || "No email available"}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                        college.status
                      )}`}
                    >
                      {formatStatus(college.status)}
                    </span>
                  </div>
                </div>
              </section>

              {/* College Information */}
              <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                      <Building2 size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        College Information
                      </h2>
                      <p className="text-xs text-slate-400">
                        Basic college information
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <InfoItem
                      icon={<Building2 size={17} />}
                      label="College Name"
                      value={college.name}
                    />

                    <InfoItem
                      icon={<Hash size={17} />}
                      label="College Code"
                      value={college.code}
                    />

                    <InfoItem
                      icon={<Mail size={17} />}
                      label="Email Address"
                      value={college.email}
                    />

                    <InfoItem
                      icon={<Phone size={17} />}
                      label="Phone Number"
                      value={college.phone}
                    />

                    <InfoItem
                      icon={<MapPin size={17} />}
                      label="Address"
                      value={college.address}
                    />
                  </div>
                </section>

                {/* Account Information */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <ShieldCheck size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Account Information
                      </h2>
                      <p className="text-xs text-slate-400">
                        College account status
                      </p>
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div>
                      <p className="text-xs font-medium text-slate-400">
                        Account Status
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-800">
                        {formatStatus(college.status)}
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-4">
                      <p className="text-xs font-medium text-slate-400">
                        College Code
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-800">
                        {college.code || "N/A"}
                      </p>
                    </div>

                    <div className="border-t border-slate-100 pt-4">
                      <p className="text-xs font-medium text-slate-400">
                        Account Type
                      </p>
                      <p className="mt-2 text-sm font-bold text-slate-800">
                        College
                      </p>
                    </div>
                  </div>
                </section>

                {/* Registration Information */}
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
                  <div className="mb-6 flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                      <CalendarDays size={20} />
                    </div>

                    <div>
                      <h2 className="font-bold text-slate-900">
                        Registration Information
                      </h2>
                      <p className="text-xs text-slate-400">
                        College registration details
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                    <InfoItem
                      icon={<CalendarDays size={17} />}
                      label="Registration Date"
                      value={formatDate(college.createdAt)}
                    />

                    <InfoItem
                      icon={<Clock size={17} />}
                      label="Registered At"
                      value={formatDateTime(college.createdAt)}
                    />
                  </div>
                </section>
              </div>

              <p className="mt-6 text-center text-xs text-slate-400">
                CampusCare AI · College Profile Management
              </p>
            </>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
              <Building2 className="mx-auto text-slate-300" size={40} />
              <h2 className="mt-4 font-bold text-slate-800">
                College Not Found
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                The requested college could not be found.
              </p>
              <button
                onClick={() => navigateTo("/super-admin/colleges")}
                className="mt-5 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Back to Colleges
              </button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

function InfoItem({ icon, label, value }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
        {icon}
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold text-slate-800">
        {value || "N/A"}
      </p>
    </div>
  );
}
