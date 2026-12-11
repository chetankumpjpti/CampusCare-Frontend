
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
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
} from "lucide-react";
import api from "@/lib/api";

const menuItems = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { name: "My Complaints", path: "/dashboard/my-complaints", icon: ClipboardList },
  { name: "Notices", path: "/dashboard/notices", icon: BellRing },
  { name: "Submit Complaint", path: "/dashboard/submit-complaint", icon: PlusCircle },
  { name: "AI Chat", path: "/dashboard/ai-chat", icon: MessageCircle },
];

export default function DashboardLayout({ children }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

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
