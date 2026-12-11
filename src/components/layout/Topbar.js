
"use client";

import {
  Search,
  Bell,
  ChevronDown,
  CalendarDays,
} from "lucide-react";

export default function Topbar() {
  return (
    <header className="sticky top-0 z-50 flex min-h-[90px] items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 md:px-8">

      {/* Left Section */}
      <div className="ml-12 md:ml-0">
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Pages</span>
          <span>/</span>
          <span className="font-semibold text-blue-700">
            Dashboard
          </span>
        </div>

        <h1 className="mt-1 text-lg font-bold text-slate-800 md:text-xl">
          Dashboard Overview
        </h1>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">

        <div className="hidden items-center gap-2 text-xs text-slate-500 xl:flex">
          <CalendarDays size={17} />
          <span>Campus Administration</span>
        </div>

        {/* Search */}
        <div className="hidden h-10 w-52 items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 lg:flex">
          <Search size={17} className="text-slate-400" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs outline-none placeholder:text-slate-400"
          />

          <kbd className="rounded border border-slate-200 bg-white px-1.5 py-1 text-[9px] text-slate-400">
            Ctrl K
          </kbd>
        </div>

        {/* Notifications */}
        <button
          aria-label="Notifications"
          className="relative grid h-10 w-10 place-items-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-blue-700"
        >
          <Bell size={20} />

          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-red-500" />
        </button>

        {/* Profile */}
        <button className="flex items-center gap-2 rounded-lg p-1.5 transition hover:bg-slate-50">
          <div className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 text-sm font-bold text-blue-700">
            CP
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-slate-800">
              Chetan Prajapati
            </p>
            <p className="mt-1 text-[10px] text-slate-400">
              Administrator
            </p>
          </div>

          <ChevronDown size={16} className="hidden text-slate-400 sm:block" />
        </button>

      </div>
    </header>
  );
}
