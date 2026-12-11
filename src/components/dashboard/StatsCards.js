
import {
  ClipboardList,
  Clock3,
  CheckCircle2,
  AlertCircle,
  TrendingUp,
} from "lucide-react";

const stats = [
  {
    title: "Total Complaints",
    value: "248",
    change: "+12.5%",
    description: "Compared to last month",
    icon: ClipboardList,
    color: "blue",
    bg: "bg-blue-50",
    text: "text-blue-600",
  },
  {
    title: "Pending Complaints",
    value: "42",
    change: "Needs attention",
    description: "Awaiting action",
    icon: Clock3,
    color: "amber",
    bg: "bg-amber-50",
    text: "text-amber-600",
  },
  {
    title: "Resolved Complaints",
    value: "186",
    change: "+8.2%",
    description: "Successfully resolved",
    icon: CheckCircle2,
    color: "green",
    bg: "bg-green-50",
    text: "text-green-600",
  },
  {
    title: "In Progress",
    value: "20",
    change: "Currently active",
    description: "Being addressed",
    icon: AlertCircle,
    color: "purple",
    bg: "bg-purple-50",
    text: "text-purple-600",
  },
];

export default function StatsCards() {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => {
        const Icon = stat.icon;

        return (
          <div
            key={stat.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-md"
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-500">
                {stat.title}
              </p>

              <div className={`grid h-11 w-11 place-items-center rounded-xl ${stat.bg} ${stat.text}`}>
                <Icon size={21} />
              </div>
            </div>

            <h2 className="mt-5 text-3xl font-bold text-slate-800">
              {stat.value}
            </h2>

            <div className="mt-4 flex items-center gap-2">
              <span className={`flex items-center gap-1 text-xs font-semibold ${stat.text}`}>
                <TrendingUp size={13} />
                {stat.change}
              </span>

              <span className="text-xs text-slate-400">
                {stat.description}
              </span>
            </div>
          </div>
        );
      })}
    </div>
  );
}
