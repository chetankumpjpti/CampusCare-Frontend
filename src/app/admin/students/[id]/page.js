
"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  ArrowLeft,
  Mail,
  CalendarDays,
  ShieldCheck,
  ShieldAlert,
  UserRound,
  Building2,
  Clock,
  RefreshCw,
  X,
  Pencil,
  Save,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";
import { studentService } from "@/services/studentService";
import { departmentService } from "@/services/departmentService";

export default function StudentDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const studentId = params.id;

  const [student, setStudent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const [editModal, setEditModal] = useState(false);
  const [saving, setSaving] = useState(false);

  const [departments, setDepartments] = useState([]);
  const [departmentsLoading, setDepartmentsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    status: "active",
    departmentId: "",
  });

  // Verify Admin
  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (!user || user.role !== "college_admin") {
          await denyAccessAndRedirect(router, user, "college_admin");
          return;
        }

        if (isMounted) {
          setIsAdminVerified(true);
        }
      } catch (error) {
        console.error("Admin verification error:", error);
        router.replace("/");
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // Fetch Student Details
  const fetchStudentDetails = useCallback(async () => {
    if (!studentId) return;

    try {
      setLoading(true);

      const response = await studentService.getStudentById(studentId);

      setStudent(response.student);
    } catch (error) {
      console.error("Student details error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
        return;
      }

      if (error.response?.status === 403) {
        router.replace("/dashboard");
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Unable to Load Student",
        text:
          error.response?.data?.message ||
          "Student details could not be loaded.",
        confirmButtonColor: "#4f46e5",
      }).then(() => {
        router.push("/admin/students");
      });
    } finally {
      setLoading(false);
    }
  }, [studentId, router]);

  useEffect(() => {
    if (isAdminVerified && studentId) {
      Promise.resolve().then(fetchStudentDetails);
    }
  }, [isAdminVerified, studentId, fetchStudentDetails]);

  // Open Edit Modal
  const handleEditClick = async () => {
    if (!student) return;

    setFormData({
      name: student.name || "",
      email: student.email || "",
      status: student.status || "active",
      departmentId:
        student.departmentId?._id ||
        student.departmentId ||
        "",
    });

    try {
      setDepartmentsLoading(true);

      const response = await departmentService.getAllDepartments();

      setDepartments(response.departments || []);
      setEditModal(true);
    } catch (error) {
      console.error("Department loading error:", error);

      Swal.fire({
        icon: "error",
        title: "Departments Not Loaded",
        text:
          error.response?.data?.message ||
          "Unable to load departments.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setDepartmentsLoading(false);
    }
  };

  // Handle Input Changes
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Update Student
  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    const name = formData.name.trim();
    const email = formData.email.trim().toLowerCase();

    if (!name || !email) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please enter student name and email.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      Swal.fire({
        icon: "warning",
        title: "Invalid Email",
        text: "Please enter a valid email address.",
        confirmButtonColor: "#4f46e5",
      });
      return;
    }

    try {
      setSaving(true);

      const updatedData = {
        name,
        email,
        status: formData.status,
        departmentId: formData.departmentId || null,
      };

      const response = await studentService.updateStudent(
        studentId,
        updatedData
      );

      if (response.student) {
        setStudent(response.student);
      } else {
        await fetchStudentDetails();
      }

      setEditModal(false);

      await Swal.fire({
        icon: "success",
        title: "Student Updated!",
        text: "Student profile has been updated successfully.",
        confirmButtonColor: "#4f46e5",
        timer: 2000,
        timerProgressBar: true,
      });
    } catch (error) {
      console.error("Update student error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update student details. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setSaving(false);
    }
  };

  // Initials
  const getInitials = (name) => {
    if (!name) return "ST";

    return name
      .trim()
      .split(" ")
      .slice(0, 2)
      .map((word) => word[0])
      .join("")
      .toUpperCase();
  };

  // Date Format
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  // Date and Time
  const formatDateTime = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Status Styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700 border-emerald-100";

      case "inactive":
        return "bg-amber-50 text-amber-700 border-amber-100";

      case "suspended":
        return "bg-red-50 text-red-700 border-red-100";

      default:
        return "bg-slate-100 text-slate-600 border-slate-200";
    }
  };

  // Format Status
  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl p-5 sm:p-8">

        {/* Page Heading */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Student Profile
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Student information and account details
            </p>
          </div>

          <button
            onClick={fetchStudentDetails}
            disabled={loading || !isAdminVerified}
            className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
            title="Refresh"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>

        {/* Back Button */}
        <button
          onClick={() => router.push("/admin/students")}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={18} />
          Back to Students
        </button>

        {!isAdminVerified || loading ? (
          <div className="flex min-h-80 flex-col items-center justify-center">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

            <p className="mt-4 text-sm text-slate-400">
              {!isAdminVerified
                ? "Verifying administrator..."
                : "Loading student profile..."}
            </p>
          </div>
        ) : student ? (
          <>
            {/* Profile Header */}
            <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="h-32 bg-gradient-to-r from-indigo-600 via-indigo-500 to-violet-500" />

              <div className="px-6 pb-6 sm:px-8">
                <div className="-mt-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end">
                    <div className="flex h-24 w-24 items-center justify-center rounded-2xl border-4 border-white bg-indigo-100 text-2xl font-bold text-indigo-700 shadow-sm">
                      {getInitials(student.name)}
                    </div>

                    <div className="pb-1">
                      <h2 className="text-2xl font-bold text-slate-900">
                        {student.name}
                      </h2>

                      <p className="mt-1 text-sm text-slate-500">
                        {student.email}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 sm:pb-2">
                    <span
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${getStatusStyle(
                        student.status
                      )}`}
                    >
                      {formatStatus(student.status)}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-bold ${
                        student.isEmailVerified
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-amber-50 text-amber-700"
                      }`}
                    >
                      {student.isEmailVerified
                        ? "Email Verified"
                        : "Email Not Verified"}
                    </span>

                    <button
                      onClick={handleEditClick}
                      disabled={departmentsLoading}
                      className="flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
                    >
                      {departmentsLoading ? (
                        <RefreshCw size={15} className="animate-spin" />
                      ) : (
                        <Pencil size={15} />
                      )}
                      Edit Profile
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* Profile Information */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

              {/* Personal Information */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-2">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <UserRound size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Personal Information
                    </h2>

                    <p className="text-xs text-slate-400">
                      Basic student information
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <InfoItem
                    icon={<UserRound size={17} />}
                    label="Full Name"
                    value={student.name}
                  />

                  <InfoItem
                    icon={<Mail size={17} />}
                    label="Email Address"
                    value={student.email}
                  />

                  <InfoItem
                    icon={<Building2 size={17} />}
                    label="Department"
                    value={student.departmentId?.name || "Not Assigned"}
                  />

                  <InfoItem
                    icon={<GraduationCap size={17} />}
                    label="Department Code"
                    value={student.departmentId?.code || "Not Available"}
                  />
                </div>
              </section>

              {/* Account Information */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                    <ShieldCheck size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Account Information
                    </h2>

                    <p className="text-xs text-slate-400">
                      Account status and security
                    </p>
                  </div>
                </div>

                <div className="space-y-5">
                  <div>
                    <p className="text-xs font-medium text-slate-400">
                      Account Status
                    </p>

                    <p className="mt-2 text-sm font-bold text-slate-800">
                      {formatStatus(student.status)}
                    </p>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-xs font-medium text-slate-400">
                      Email Verification
                    </p>

                    <div className="mt-2 flex items-center gap-2">
                      {student.isEmailVerified ? (
                        <>
                          <ShieldCheck
                            size={17}
                            className="text-emerald-600"
                          />
                          <span className="text-sm font-semibold text-emerald-700">
                            Verified
                          </span>
                        </>
                      ) : (
                        <>
                          <ShieldAlert
                            size={17}
                            className="text-amber-600"
                          />
                          <span className="text-sm font-semibold text-amber-700">
                            Not Verified
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-4">
                    <p className="text-xs font-medium text-slate-400">
                      User Role
                    </p>

                    <p className="mt-2 text-sm font-bold capitalize text-slate-800">
                      Student
                    </p>
                  </div>
                </div>
              </section>

              {/* Registration Information */}
              <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-3">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                    <CalendarDays size={20} />
                  </div>

                  <div>
                    <h2 className="font-bold text-slate-900">
                      Registration Information
                    </h2>

                    <p className="text-xs text-slate-400">
                      Student account registration details
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                  <InfoItem
                    icon={<CalendarDays size={17} />}
                    label="Registration Date"
                    value={formatDate(student.createdAt)}
                  />

                  <InfoItem
                    icon={<Clock size={17} />}
                    label="Registered At"
                    value={formatDateTime(student.createdAt)}
                  />
                </div>
              </section>
            </div>

            <p className="mt-6 text-center text-xs text-slate-400">
              CampusCare AI · Student Profile Management
            </p>
          </>
        ) : null}
      </div>

      {/* Edit Student Modal */}
      {editModal && student && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 px-6 py-5">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  Edit Student Profile
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  Update student account information
                </p>
              </div>

              <button
                type="button"
                onClick={() => setEditModal(false)}
                disabled={saving}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleUpdateStudent} className="p-6">
              <div className="space-y-5">

                {/* Name */}
                <div>
                  <label
                    htmlFor="student-name"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Full Name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="student-name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      placeholder="Enter student name"
                      required
                      maxLength={100}
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:bg-slate-50"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="student-email"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="student-email"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      placeholder="Enter email address"
                      required
                      disabled={saving}
                      className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:bg-slate-50"
                    />
                  </div>
                </div>

                {/* Status */}
                <div>
                  <label
                    htmlFor="student-status"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Account Status
                  </label>

                  <select
                    id="student-status"
                    name="status"
                    value={formData.status}
                    onChange={handleInputChange}
                    disabled={saving}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:bg-slate-50"
                  >
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                    <option value="suspended">Suspended</option>
                  </select>
                </div>

                {/* Department */}
                <div>
                  <label
                    htmlFor="student-department"
                    className="mb-2 block text-sm font-semibold text-slate-700"
                  >
                    Department
                  </label>

                  <div className="relative">
                    <Building2
                      size={18}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <select
                      id="student-department"
                      name="departmentId"
                      value={formData.departmentId}
                      onChange={handleInputChange}
                      disabled={saving || departmentsLoading}
                      className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50 disabled:bg-slate-50"
                    >
                      <option value="">Not Assigned</option>

                      {departments.map((department) => (
                        <option
                          key={department._id}
                          value={department._id}
                        >
                          {department.name} ({department.code})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="mt-7 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setEditModal(false)}
                  disabled={saving}
                  className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      Saving...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      Save Changes
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

// Reusable Information Component
function InfoItem({ icon, label, value }) {
  return (
    <div>
      <p className="flex items-center gap-2 text-xs font-medium text-slate-400">
        {icon}
        {label}
      </p>

      <p className="mt-2 break-words text-sm font-semibold text-slate-800">
        {value || "N/A"}
      </p>
    </div>
  );
}
