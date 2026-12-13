
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  GraduationCap,
  LayoutDashboard,
  ClipboardList,
  PlusCircle,
  Clock,
  CheckCircle2,
  AlertCircle,
  Menu,
  Bell,
  UserRound,
  ArrowUpRight,
  FileText,
  X,
} from "lucide-react";

import api from "@/lib/api";

export default function StudentDashboard() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenu, setMobileMenu] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get("/auth/me");

        setUser(
          response.data.user ||
          response.data.data?.user ||
          response.data.data ||
          response.data
        );
      } catch (error) {
        router.replace("/");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
  }, [router]);

  const showComingSoon = () => {
    Swal.fire({
      icon: "info",
      title: "Coming Soon",
      text: "This feature will be available in the next update.",
      confirmButtonColor: "#1d4ed8",
    });
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Loading your dashboard...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const firstName = user.name?.split(" ")[0] || "Student";

  const stats = [
    {
      title: "Total Complaints",
      value: "0",
      detail: "All submitted complaints",
      icon: ClipboardList,
      color: "bg-blue-50 text-blue-600",
    },
    {
      title: "Pending",
      value: "0",
      detail: "Waiting for review",
      icon: Clock,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "In Progress",
      value: "0",
      detail: "Currently being handled",
      icon: AlertCircle,
      color: "bg-violet-50 text-violet-600",
    },
    {
      title: "Resolved",
      value: "0",
      detail: "Successfully completed",
      icon: CheckCircle2,
      color: "bg-emerald-50 text-emerald-600",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">

      {/* Mobile Overlay */}
      {mobileMenu && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/40 lg:hidden"
          onClick={() => setMobileMenu(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-slate-100 px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-700 text-white">
              <GraduationCap size={23} />
            </div>
            <div>
              <h1 className="text-lg font-bold tracking-tight text-slate-900">
                CampusCare
              </h1>
              <p className="text-[10px] font-semibold uppercase tracking-[2px] text-blue-600">
                Student Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 py-7">
          <p className="mb-3 px-3 text-[11px] font-bold uppercase tracking-widest text-slate-400">
            Main Menu
          </p>

          <button className="flex w-full items-center gap-3 rounded-xl bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-700">
            <LayoutDashboard size={19} />
            Dashboard
          </button>

          <button
            onClick={showComingSoon}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <ClipboardList size={19} />
            My Complaints
          </button>

          <button
            onClick={showComingSoon}
            className="mt-2 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
          >
            <PlusCircle size={19} />
            Submit Complaint
          </button>
        </div>

        <div className="mt-auto border-t border-slate-100 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-800">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">Student Account</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-h-screen lg:ml-64">

        {/* Topbar */}
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-slate-200 bg-white/90 px-5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
            >
              <Menu size={22} />
            </button>

            <div>
              <p className="text-xs font-medium text-slate-400">
                Student Portal / Overview
              </p>
              <h2 className="text-lg font-bold text-slate-900">
                Dashboard
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={showComingSoon}
              className="relative rounded-xl border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50"
            >
              <Bell size={19} />
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-blue-600" />
            </button>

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
        </header>

        {/* Dashboard Body */}
        <div className="mx-auto max-w-7xl p-5 sm:p-8">

          {/* Welcome Section */}
          <section className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-800 to-indigo-700 p-6 text-white shadow-lg shadow-blue-900/10 sm:p-8">
            <div className="relative z-10 max-w-xl">
              <p className="mb-2 text-sm font-medium text-blue-100">
                Welcome to CampusCare AI
              </p>

              <h1 className="text-2xl font-bold sm:text-3xl">
                Hello, {firstName}! 👋
              </h1>

              <p className="mt-3 text-sm leading-6 text-blue-100">
                Your voice matters. Submit campus-related complaints,
                track their progress, and help us make your campus better.
              </p>

              <button
                onClick={showComingSoon}
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-blue-800 shadow-sm transition hover:bg-blue-50"
              >
                <PlusCircle size={18} />
                Submit a Complaint
                <ArrowUpRight size={17} />
              </button>
            </div>

            <div className="absolute -right-10 -top-20 h-64 w-64 rounded-full border-[35px] border-white/10" />
            <div className="absolute -bottom-28 right-32 h-64 w-64 rounded-full border-[35px] border-white/10" />
          </section>

          {/* Stats */}
          <section className="mt-8">
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900">
                Complaint Overview
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Track the status of your campus complaints.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {stats.map((item) => {
                const Icon = item.icon;

                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                  >
                    <div className="flex items-center justify-between">
                      <div className={`rounded-xl p-3 ${item.color}`}>
                        <Icon size={21} />
                      </div>
                      <ArrowUpRight size={18} className="text-slate-300" />
                    </div>

                    <p className="mt-5 text-sm font-medium text-slate-500">
                      {item.title}
                    </p>
                    <h3 className="mt-1 text-3xl font-bold text-slate-900">
                      {item.value}
                    </h3>
                    <p className="mt-2 text-xs text-slate-400">
                      {item.detail}
                    </p>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Recent Complaints */}
          <section className="mt-8 rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-5 sm:px-6">
              <div>
                <h2 className="font-bold text-slate-900">
                  Recent Complaints
                </h2>
                <p className="mt-1 text-xs text-slate-500">
                  Your latest complaint activity
                </p>
              </div>

              <button
                onClick={showComingSoon}
                className="text-sm font-semibold text-blue-700 hover:text-blue-900"
              >
                View All
              </button>
            </div>

            <div className="flex flex-col items-center px-5 py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600">
                <FileText size={29} />
              </div>

              <h3 className="mt-5 font-bold text-slate-800">
                No complaints yet
              </h3>

              <p className="mt-2 max-w-sm text-sm leading-6 text-slate-500">
                You haven&apos;t submitted any complaints. If you face an issue
                on campus, let us know.
              </p>

              <button
                onClick={showComingSoon}
                className="mt-5 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-800"
              >
                Submit Your First Complaint
              </button>
            </div>
          </section>

          <footer className="py-7 text-center text-xs text-slate-400">
            © 2026 CampusCare AI. Making campuses better together.
          </footer>
        </div>
      </main>
    </div>
  );
}
