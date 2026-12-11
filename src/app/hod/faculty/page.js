
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  RefreshCw,
  Search,
  Mail,
  Building2,
  UserRound,
  CalendarDays,
  Users,
  UsersRound,
  Plus,
  Eye,
  EyeOff,
  UserPlus,
  X,
} from "lucide-react";

import api from "@/lib/api";

export default function HODFaculty() {
  const router = useRouter();

  const [user, setUser] = useState(null);
  const [department, setDepartment] = useState(null);
  const [faculty, setFaculty] = useState([]);

  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  useEffect(() => {
    verifyHOD();
  }, []);

  const verifyHOD = async () => {
    try {
      const response = await api.get("/auth/me");

      const currentUser =
        response.data.user ||
        response.data.data?.user ||
        response.data.data ||
        response.data;

      if (currentUser.role !== "hod") {
        await Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "Only HOD can access this page.",
          confirmButtonColor: "#4f46e5",
        });

        router.replace("/");
        return;
      }

      setUser(currentUser);
      await fetchFaculty();
    } catch (error) {
      console.error("HOD authentication error:", error);
      router.replace("/");
      setLoading(false);
    }
  };

  const fetchFaculty = async () => {
    try {
      setLoading(true);

      const response = await api.get("/complaints/hod/faculty");

      setDepartment(response.data.department || null);
      setFaculty(response.data.faculty || []);
    } catch (error) {
      console.error("Faculty loading error:", error);

      Swal.fire({
        icon: "error",
        title: "Faculty Loading Failed",
        text:
          error.response?.data?.message ||
          "Unable to load department faculty.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  };

  const closeForm = () => {
    if (creating) return;

    setShowForm(false);
    setShowPassword(false);
  };

  const handleCreateFaculty = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    if (!name || !email || !password) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please fill all fields.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    if (password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Weak Password",
        text: "Password must be at least 8 characters.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    try {
      setCreating(true);

      const response = await api.post("/users/faculty", {
        name,
        email,
        password,
      });

      setFormData({
        name: "",
        email: "",
        password: "",
      });

      setShowForm(false);
      setShowPassword(false);

      await fetchFaculty();

      await Swal.fire({
        icon: "success",
        title: "Faculty Created!",
        text:
          response.data.message ||
          "Faculty account created successfully.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      console.error("Create faculty error:", error);

      Swal.fire({
        icon: "error",
        title: "Faculty Creation Failed",
        text:
          error.response?.data?.message ||
          "Unable to create faculty. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setCreating(false);
    }
  };

  const filteredFaculty = faculty.filter((member) => {
    const query = search.toLowerCase();

    return (
      member.name?.toLowerCase().includes(query) ||
      member.email?.toLowerCase().includes(query)
    );
  });

  if (!user && loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
          <p className="mt-4 text-sm text-slate-500">
            Loading Faculty Management...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="min-h-screen bg-slate-50">
      <main className="mx-auto max-w-7xl p-5 sm:p-8">

        {/* Welcome Banner */}
        <section className="mb-8 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-700 via-indigo-600 to-violet-600 p-6 text-white shadow-lg sm:p-8">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-indigo-100">
                Head of Department Portal
              </p>

              <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
                Faculty Management
              </h1>

              <p className="mt-2 max-w-xl text-sm leading-6 text-indigo-100">
                View and manage faculty members assigned to your department.
              </p>
            </div>

            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15">
              <UsersRound size={36} />
            </div>
          </div>
        </section>

        {/* Department Information */}
        <section className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Building2 size={23} />
            </div>

            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Your Department
              </p>

              <h2 className="mt-1 text-lg font-bold text-slate-900">
                {department?.name || "Department not available"}
              </h2>

              <p className="text-xs text-slate-500">
                Department Code: {department?.code || "N/A"}
              </p>
            </div>
          </div>
        </section>

        {/* Page Heading and Actions */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Department Faculty
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Faculty members belonging to your department.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <CalendarDays size={16} />
              {new Date().toLocaleDateString("en-IN", {
                day: "numeric",
                month: "long",
                year: "numeric",
              })}
            </div>

            <button
              type="button"
              onClick={() => setShowForm(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Plus size={18} />
              Add Faculty
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <Users size={21} />
            </div>

            <h3 className="mt-5 text-3xl font-bold text-slate-900">
              {loading ? "—" : faculty.length}
            </h3>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              Total Faculty
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Faculty in your department
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <UserRound size={21} />
            </div>

            <h3 className="mt-5 text-3xl font-bold text-slate-900">
              {loading ? "—" : filteredFaculty.length}
            </h3>

            <p className="mt-1 text-sm font-semibold text-slate-700">
              Matching Results
            </p>

            <p className="mt-1 text-xs text-slate-400">
              Faculty matching your search
            </p>
          </div>
        </div>

        {/* Faculty List */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-center">
            <div>
              <h3 className="font-bold text-slate-900">
                Faculty Members
              </h3>

              <p className="mt-1 text-xs text-slate-400">
                Faculty directory for your department
              </p>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative w-full sm:w-72">
                <Search
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search name or email..."
                  className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <button
                type="button"
                onClick={() => setSearch("")}
                disabled={!search}
                className="whitespace-nowrap rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Clear Filter
              </button>

              <button
                type="button"
                onClick={fetchFaculty}
                disabled={loading}
                title="Refresh faculty"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-50"
              >
                <RefreshCw
                  size={18}
                  className={loading ? "animate-spin" : ""}
                />
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Faculty Member</th>
                  <th className="px-6 py-4">Email Address</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="py-12 text-center text-sm text-slate-400"
                    >
                      Loading faculty members...
                    </td>
                  </tr>
                ) : filteredFaculty.length === 0 ? (
                  <tr>
                    <td colSpan="4" className="py-14 text-center">
                      <UsersRound
                        size={36}
                        className="mx-auto mb-3 text-slate-300"
                      />

                      <p className="text-sm font-semibold text-slate-600">
                        {search
                          ? "No matching faculty found."
                          : "No faculty members found."}
                      </p>

                      <p className="mt-1 text-xs text-slate-400">
                        {search
                          ? "Try another name or email."
                          : "Create a faculty account to see members here."}
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredFaculty.map((member) => (
                    <tr
                      key={member._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                            {member.name?.charAt(0)?.toUpperCase() || "F"}
                          </div>

                          <div>
                            <p className="text-sm font-semibold text-slate-800">
                              {member.name || "Faculty"}
                            </p>

                            <p className="mt-1 text-xs text-slate-400">
                              Faculty ID: {member._id?.slice(-6) || "N/A"}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                          <Mail size={15} className="shrink-0 text-slate-400" />
                          {member.email || "N/A"}
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <span className="rounded-lg bg-indigo-50 px-3 py-2 text-xs font-bold text-indigo-700">
                          Faculty
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <span className="inline-flex items-center rounded-lg bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
                          Active
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          <div className="border-t border-slate-100 px-5 py-4">
            <p className="text-xs text-slate-400">
              Showing {filteredFaculty.length} of {faculty.length} faculty members
            </p>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center justify-between gap-2 text-xs text-slate-400 sm:flex-row">
          <p>© 2026 CampusCare AI. All rights reserved.</p>
          <p>Smart Campus Management Platform</p>
        </footer>
      </main>

      {/* Add Faculty Popup Modal */}
      {showForm && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) closeForm();
          }}
        >
          <div className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                  <UserPlus size={22} />
                </div>

                <div>
                  <h3 className="font-bold text-slate-900">
                    Add Faculty Member
                  </h3>
                  <p className="mt-1 text-xs text-slate-400">
                    Create an account for your department
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeForm}
                disabled={creating}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 disabled:opacity-50"
                aria-label="Close popup"
              >
                <X size={21} />
              </button>
            </div>

            <form onSubmit={handleCreateFaculty} className="p-6">
              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Faculty Name
                </label>

                <input
                  type="text"
                  required
                  maxLength={100}
                  autoFocus
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter faculty name"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="mb-5">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Email Address
                </label>

                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      email: e.target.value,
                    })
                  }
                  placeholder="faculty@college.com"
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <div className="mb-6">
                <label className="mb-2 block text-sm font-semibold text-slate-700">
                  Temporary Password
                </label>

                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 pr-12 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-indigo-600"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                  </button>
                </div>

                <p className="mt-2 text-xs text-slate-400">
                  Share the temporary password securely with the faculty member.
                </p>
              </div>

              <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  disabled={creating}
                  onClick={closeForm}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {creating ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      Create Faculty
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
