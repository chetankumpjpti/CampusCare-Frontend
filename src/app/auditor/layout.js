"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  GraduationCap,
  ClipboardList,
  LogOut,
  UserRound,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";
import api, { isAuthError } from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

const menuItems = [
  {
    name: "Audit Log",
    path: "/auditor",
    icon: ClipboardList,
  },
];

export default function AuditorLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [authError, setAuthError] = useState(false);

  useEffect(() => {
    const verifyAuditor = async () => {
      try {
        const response = await api.get("/auth/me");
        const currentUser =
          response.data.user ||
          response.data.data?.user ||
          response.data.data ||
          response.data;

        if (currentUser.role !== "auditor") {
          await denyAccessAndRedirect(router, currentUser, "auditor");
          return;
        }

        setUser(currentUser);
      } catch (error) {
        console.error("Auditor auth error:", error);

        // Only a real authentication/authorisation failure signs the user out.
        if (isAuthError(error)) {
          router.replace("/");
          return;
        }

        setAuthError(true);
      } finally {
        setAuthChecked(true);
      }
    };

    verifyAuditor();
  }, [router]);

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
    } catch (error) {
      console.error("Logout error:", error);
    } finally {
      window.location.href = "/";
    }
  };

  // Show nothing while auth check is in progress
  if (!authChecked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Verifying access...
          </p>
        </div>
      </div>
    );
  }

  if (authError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
          <AlertCircle size={34} className="mx-auto text-amber-500" />

          <h2 className="mt-4 text-lg font-bold text-slate-900">
            Unable to verify your session
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            We could not reach the CampusCare server. You are still signed in -
            please try again.
          </p>

          <button
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="fixed left-0 top-0 z-40 flex h-screen w-[240px] flex-col bg-[#101d38] text-white">
        {/* Logo */}
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-500">
            <GraduationCap size={22} />
          </div>
          <div>
            <h1 className="text-base font-bold">CampusCare AI</h1>
            <p className="text-xs text-slate-400">Auditor Portal</p>
          </div>
        </div>

        {/* Read-only badge */}
        <div className="mx-4 mt-4 flex items-center gap-2 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-2.5">
          <ShieldCheck size={16} className="shrink-0 text-indigo-400" />
          <span className="text-xs font-semibold text-indigo-300">
            Read-only access
          </span>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-4 py-5">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[2px] text-slate-500">
            Audit
          </p>

          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.path;

            return (
              <Link
                key={item.path}
                href={item.path}
                className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-indigo-600 text-white shadow-lg shadow-indigo-900/30"
                    : "text-slate-300 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={18} />
                {item.name}
              </Link>
            );
          })}
        </nav>

        {/* Profile + Logout */}
        <div className="border-t border-white/10 p-4">
          <div className="mb-3 flex items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-500/30 text-indigo-300">
              <UserRound size={17} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-200">
                {user.name}
              </p>
              <p className="text-xs text-slate-500">Auditor</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium text-red-300 transition hover:bg-red-500/10 hover:text-red-200"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Area */}
      <div className="min-h-screen pl-[240px]">
        <main className="min-h-screen p-6 sm:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
