
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  ClipboardList,
  BellRing,
  PlusCircle,
  MessageCircle,
  GraduationCap,
  Menu,
  X,
  LogOut,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import api, { isAuthError } from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "My Complaints", path: "/dashboard/my-complaints", icon: ClipboardList },
  { name: "Notices", path: "/dashboard/notices", icon: BellRing },
  { name: "Submit Complaint", path: "/dashboard/submit-complaint", icon: PlusCircle },
  { name: "AI Chat", path: "/dashboard/ai-chat", icon: MessageCircle },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isStudentVerified, setIsStudentVerified] = useState(false);
  const [authError, setAuthError] = useState(false);

  // Verify the student role before any dashboard page (and its API calls)
  // mounts. Users signed in with another role are sent to their own dashboard.
  useEffect(() => {
    let isMounted = true;

    const verifyStudent = async () => {
      try {
        const response = await api.get("/auth/me");

        const currentUser =
          response.data.user ||
          response.data.data?.user ||
          response.data.data ||
          response.data;

        if (!currentUser || currentUser.role !== "student") {
          await denyAccessAndRedirect(router, currentUser, "student");
          return;
        }

        if (isMounted) {
          setIsStudentVerified(true);
        }
      } catch (error) {
        console.error("Dashboard auth error:", error);

        // Only a real authentication/authorisation failure signs the user out.
        // A network or server error keeps them here with a retry option.
        if (isAuthError(error)) {
          router.replace("/");
          return;
        }

        if (isMounted) {
          setAuthError(true);
        }
      }
    };

    verifyStudent();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // AI Chat par student dashboard layout hide rahega
  const isAIChatPage = pathname === "/dashboard/ai-chat";

  const handleLogout = async () => {
    try {
      await api.post("/auth/logout");
      window.location.href = "/";
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  // Nothing below this point may render - including the AI chat page - until
  // the role check has finished and the visitor is a verified student.
  if (!isStudentVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
        {authError ? (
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
              className="mt-6 inline-flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Retry
            </button>
          </div>
        ) : (
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
            <p className="mt-4 text-sm font-medium text-slate-500">
              Verifying access...
            </p>
          </div>
        )}
      </div>
    );
  }

  // AI Chat: render only page content, without sidebar
  if (isAIChatPage) {
    return <>{children}</>;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Mobile Menu Button */}
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-[120] rounded-lg border bg-white p-2 text-blue-700 shadow md:hidden"
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Mobile Overlay */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-[90] bg-slate-950/50 md:hidden"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-[100] flex flex-col bg-[#101d38] py-6 text-white transition-all duration-300
          ${
            sidebarCollapsed
              ? "w-[260px] px-4 md:w-[80px] md:px-2"
              : "w-[260px] px-4"
          }
          ${
            mobileOpen
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }`}
      >
        {/* Collapse / Expand Button */}
        <button
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          title={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          aria-label={sidebarCollapsed ? "Expand Sidebar" : "Collapse Sidebar"}
          className="absolute -right-3 top-8 z-[110] hidden h-7 w-7 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-md transition hover:bg-blue-600 hover:text-white md:flex"
        >
          {sidebarCollapsed ? (
            <ChevronRight size={16} />
          ) : (
            <ChevronLeft size={16} />
          )}
        </button>

        {/* Logo */}
        <div
          className={`mb-12 flex items-center gap-3 ${
            sidebarCollapsed ? "md:justify-center" : ""
          }`}
        >
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600">
            <GraduationCap size={26} />
          </div>

          {!sidebarCollapsed && (
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                CampusCare
              </h2>
              <p className="mt-1 text-[9px] tracking-[2px] text-slate-400">
                STUDENT PORTAL
              </p>
            </div>
          )}
        </div>

        {/* Main Menu Heading */}
        {!sidebarCollapsed && (
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-slate-400">
            MAIN MENU
          </p>
        )}

        {/* Navigation */}
        <nav className="flex flex-col gap-2">
          {menuItems.map((item) => {
            const Icon = item.icon;

            const active =
              item.path === "/dashboard"
                ? pathname === "/dashboard"
                : pathname === item.path ||
                  pathname.startsWith(`${item.path}/`);

            return (
              <Link
                key={item.path}
                href={item.path}
                title={sidebarCollapsed ? item.name : ""}
                onClick={() => setMobileOpen(false)}
                className={`flex min-h-12 items-center gap-3 rounded-xl text-[13px] font-medium transition
                  ${
                    sidebarCollapsed
                      ? "justify-center px-2 md:px-0"
                      : "px-3"
                  }
                  ${
                    active
                      ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
              >
                <Icon size={22} className="shrink-0" />

                {!sidebarCollapsed && (
                  <span>{item.name}</span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Bottom Section */}
        <div className="mt-auto">
          {/* Logout */}
          <button
            onClick={handleLogout}
            title={sidebarCollapsed ? "Logout" : ""}
            className={`flex min-h-12 w-full items-center gap-3 rounded-xl text-[13px] text-slate-300 transition hover:bg-slate-800 hover:text-white
              ${
                sidebarCollapsed
                  ? "justify-center px-2 md:px-0"
                  : "px-3"
              }`}
          >
            <LogOut size={20} />

            {!sidebarCollapsed && (
              <span>Logout</span>
            )}
          </button>

          {/* Profile */}
          <div
            className={`mt-6 flex items-center gap-3 rounded-xl bg-slate-800/80 p-3
              ${
                sidebarCollapsed
                  ? "justify-center px-1 md:px-0"
                  : ""
              }`}
          >
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-blue-600 text-xs font-bold">
              CC
            </div>

            {!sidebarCollapsed && (
              <div className="min-w-0">
                <p className="text-xs font-semibold">
                  CampusCare AI
                </p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Student Portal
                </p>
              </div>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`min-h-screen min-w-0 w-full transition-all duration-300
          ${
            sidebarCollapsed
              ? "md:pl-[80px]"
              : "md:pl-[260px]"
          }`}
      >
        {children}
      </main>
    </div>
  );
}
