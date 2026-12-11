
"use client";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import { TrendingUp } from "lucide-react";

const data = [
  { month: "Jan", complaints: 35, resolved: 25 },
  { month: "Feb", complaints: 48, resolved: 32 },
  { month: "Mar", complaints: 42, resolved: 30 },
  { month: "Apr", complaints: 65, resolved: 48 },
  { month: "May", complaints: 55, resolved: 43 },
  { month: "Jun", complaints: 78, resolved: 61 },
  { month: "Jul", complaints: 68, resolved: 55 },
];

export default function ComplaintsChart() {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Complaint Analytics
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Monthly complaint performance
          </p>
        </div>

        <div className="flex items-center gap-4 text-xs">
          <span className="flex items-center gap-2 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-sm bg-blue-600" />
            Complaints
          </span>

          <span className="flex items-center gap-2 text-slate-500">
            <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />
            Resolved
          </span>
        </div>
      </div>

      <div className="h-[280px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 5, left: -20, bottom: 0 }}
            barGap={6}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              vertical={false}
              stroke="#edf0f5"
            />

            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 12 }}
              dy={10}
            />

            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#94a3b8", fontSize: 11 }}
            />

            <Tooltip
              cursor={{ fill: "#f1f5f9" }}
              contentStyle={{
                borderRadius: "10px",
                border: "1px solid #e2e8f0",
                fontSize: "12px",
              }}
            />

            <Bar
              dataKey="complaints"
              fill="#2563eb"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
            />

            <Bar
              dataKey="resolved"
              fill="#10b981"
              radius={[5, 5, 0, 0]}
              maxBarSize={24}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="mt-4 flex items-center gap-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <TrendingUp size={15} className="text-emerald-500" />
        Complaint performance overview
      </div>
    </div>
  );
}
