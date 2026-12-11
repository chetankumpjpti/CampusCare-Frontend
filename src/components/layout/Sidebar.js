
"use client";

import { useState } from "react";
import {
  LayoutDashboard,
  ClipboardList,
  Users,
  Building2,
  BarChart3,
  Settings,
  HelpCircle,
  LogOut,
  GraduationCap,
  ChevronLeft,
  Menu,
  X,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "Complaints", icon: ClipboardList },
  { name: "Students", icon: Users },
  { name: "Departments", icon: Building2 },
  { name: "Reports & Analytics", icon: BarChart3 },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-[120] rounded-lg border bg-white p-2 text-blue-700 shadow md:hidden"
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-[90] bg-slate-950/50 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-[100] flex flex-col bg-[#101d38] px-4 py-6 text-white transition-all duration-300
        ${collapsed ? "w-[82px]" : "w-[260px]"}
        ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}
      >
        <div className="relative mb-12 flex items-center gap-3">
          <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-blue-600">
            <GraduationCap size={26} />
          </div>

          {!collapsed && (
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                CampusCare
              </h2>
              <p className="mt-1 text-[9px] tracking-[2px] text-slate-400">
                AI CAMPUS PORTAL
              </p>
            </div>
          )}

          <button
            onClick={() => setCollapsed(!collapsed)}
            className="absolute -right-7 top-2 hidden h-7 w-7 place-items-center rounded-lg bg-slate-700 md:grid"
          >
            <ChevronLeft
              size={17}
              className={collapsed ? "rotate-180" : ""}
            />
          </button>
        </div>

        {!collapsed && (
          <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-slate-400">
            MAIN MENU
          </p>
        )}

        <nav className="flex flex-col gap-2">
          {menuItems.map((item, index) => {
            const Icon = item.icon;

            return (
              <button
                key={item.name}
                title={collapsed ? item.name : ""}
                className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-left text-[13px] font-medium transition
                  ${index === 0
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-950/30"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"}
                  ${collapsed ? "justify-center px-0" : ""}`}
              >
                <Icon size={20} className="shrink-0" />
                {!collapsed && <span>{item.name}</span>}
              </button>
            );
          })}
        </nav>

        <div className="mt-auto">
          {!collapsed && (
            <p className="mb-4 px-3 text-[10px] font-bold tracking-[2px] text-slate-400">
              PREFERENCES
            </p>
          )}

          <div className="flex flex-col gap-2">
            {[
              { name: "Settings", icon: Settings },
              { name: "Help & Support", icon: HelpCircle },
              { name: "Logout", icon: LogOut },
            ].map((item) => {
              const Icon = item.icon;

              return (
                <button
                  key={item.name}
                  title={collapsed ? item.name : ""}
                  className={`flex min-h-12 items-center gap-3 rounded-xl px-3 text-[13px] text-slate-300 transition hover:bg-slate-800 hover:text-white
                    ${collapsed ? "justify-center px-0" : ""}`}
                >
                  <Icon size={20} />
                  {!collapsed && <span>{item.name}</span>}
                </button>
              );
            })}
          </div>

          {!collapsed && (
            <div className="mt-6 flex items-center gap-3 rounded-xl bg-slate-800/80 p-3">
              <div className="grid h-9 w-9 place-items-center rounded-lg bg-blue-600 text-xs font-bold">
                CC
              </div>
              <div>
                <p className="text-xs font-semibold">CampusCare AI</p>
                <p className="mt-1 text-[10px] text-slate-400">
                  Administration Portal
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
