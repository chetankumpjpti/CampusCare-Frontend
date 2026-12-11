
"use client";

import { useState } from "react";
import {
  Search,
  Filter,
  Eye,
  ArrowUpRight,
} from "lucide-react";

const complaints = [
  {
    id: "CMP-1024",
    student: "Rahul Sharma",
    category: "Electricity",
    subject: "Classroom Fan Not Working",
    date: "04 Dec 2026",
    priority: "High",
    status: "Pending",
  },
  {
    id: "CMP-1023",
    student: "Priya Verma",
    category: "Hostel",
    subject: "Water Supply Issue",
    date: "03 Dec 2026",
    priority: "Medium",
    status: "In Progress",
  },
  {
    id: "CMP-1022",
    student: "Aman Singh",
    category: "Infrastructure",
    subject: "Broken Classroom Bench",
    date: "03 Dec 2026",
    priority: "Low",
    status: "Resolved",
  },
  {
    id: "CMP-1021",
    student: "Neha Gupta",
    category: "Cleanliness",
    subject: "Washroom Cleaning Required",
    date: "02 Dec 2026",
    priority: "High",
    status: "Pending",
  },
  {
    id: "CMP-1020",
    student: "Mohit Kumar",
    category: "Electricity",
    subject: "Library Light Not Working",
    date: "01 Dec 2026",
    priority: "Medium",
    status: "Resolved",
  },
];

const statusStyles = {
  Pending: "bg-amber-50 text-amber-700",
  "In Progress": "bg-blue-50 text-blue-700",
  Resolved: "bg-emerald-50 text-emerald-700",
};

const priorityStyles = {
  High: "text-red-600",
  Medium: "text-amber-600",
  Low: "text-slate-500",
};

export default function RecentComplaints() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");

  const filteredComplaints = complaints.filter((item) => {
    const matchesSearch =
      item.id.toLowerCase().includes(search.toLowerCase()) ||
      item.student.toLowerCase().includes(search.toLowerCase()) ||
      item.subject.toLowerCase().includes(search.toLowerCase());

    const matchesStatus =
      status === "All" || item.status === status;

    return matchesSearch && matchesStatus;
  });

  return (
    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 md:flex-row md:items-center">
        <div>
          <h2 className="text-base font-bold text-slate-800">
            Recent Complaints
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Monitor and manage recent student complaints
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">

          <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-3">
            <Search size={15} className="text-slate-400" />
            <input
              type="text"
              placeholder="Search complaints..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-36 text-xs outline-none"
            />
          </div>

          <div className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 px-2">
            <Filter size={14} className="text-slate-400" />

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              className="bg-transparent text-xs outline-none"
            >
              <option value="All">All Status</option>
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Resolved">Resolved</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[850px] text-left">
          <thead className="bg-slate-50">
            <tr className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-5 py-4">Complaint ID</th>
              <th className="px-5 py-4">Student</th>
              <th className="px-5 py-4">Subject</th>
              <th className="px-5 py-4">Date</th>
              <th className="px-5 py-4">Priority</th>
              <th className="px-5 py-4">Status</th>
              <th className="px-5 py-4">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {filteredComplaints.map((item) => (
              <tr
                key={item.id}
                className="transition hover:bg-slate-50"
              >
                <td className="px-5 py-4 text-xs font-semibold text-blue-700">
                  {item.id}
                </td>

                <td className="px-5 py-4">
                  <p className="text-xs font-semibold text-slate-700">
                    {item.student}
                  </p>
                  <p className="mt-1 text-[10px] text-slate-400">
                    {item.category}
                  </p>
                </td>

                <td className="px-5 py-4 text-xs text-slate-600">
                  {item.subject}
                </td>

                <td className="px-5 py-4 text-xs text-slate-500">
                  {item.date}
                </td>

                <td className="px-5 py-4">
                  <span className={`text-xs font-semibold ${priorityStyles[item.priority]}`}>
                    {item.priority}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <span className={`rounded-full px-3 py-1.5 text-[10px] font-semibold ${statusStyles[item.status]}`}>
                    {item.status}
                  </span>
                </td>

                <td className="px-5 py-4">
                  <button
                    title="View complaint"
                    onClick={() => alert(`Complaint: ${item.id}\n${item.subject}`)}
                    className="grid h-8 w-8 place-items-center rounded-lg text-slate-500 transition hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Eye size={16} />
                  </button>
                </td>
              </tr>
            ))}

            {filteredComplaints.length === 0 && (
              <tr>
                <td
                  colSpan={7}
                  className="px-5 py-10 text-center text-sm text-slate-400"
                >
                  No complaints found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-slate-100 px-5 py-4">
        <p className="text-xs text-slate-400">
          Showing {filteredComplaints.length} of {complaints.length} complaints
        </p>

        <span className="flex items-center gap-1 text-xs font-medium text-blue-600">
          Latest submissions
          <ArrowUpRight size={14} />
        </span>
      </div>
    </section>
  );
}
