
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  Users,
  Search,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
  Mail,
  CalendarDays,
  ShieldCheck,
  ShieldAlert,
  UserCheck,
  UserX,
  Filter,
  Download,
  Plus,
  Pencil,
  MoreVertical,
  Eye,
  Trash2,
  X,
} from "lucide-react";

import api from "@/lib/api";
import { studentService } from "@/services/studentService";
import { departmentService } from "@/services/departmentService";

export default function AdminStudentsPage() {
  const router = useRouter();

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [departmentFilter, setDepartmentFilter] = useState("");
  const [departments, setDepartments] = useState([]);

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creatingStudent, setCreatingStudent] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editingStudent, setEditingStudent] = useState(false);

  const [updatingStatusId, setUpdatingStatusId] = useState(null);
  const [deletingStudentId, setDeletingStudentId] = useState(null);
  const [openActionMenuId, setOpenActionMenuId] = useState(null);

  const [selectedStudent, setSelectedStudent] = useState(null);

  const [editStudentForm, setEditStudentForm] = useState({
    name: "",
    email: "",
    departmentId: "",
  });

  const [studentForm, setStudentForm] = useState({
    name: "",
    email: "",
    password: "",
    departmentId: "",
  });

  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState({
    totalStudents: 0,
    totalPages: 1,
    currentPage: 1,
    limit: 10,
  });

  const [stats, setStats] = useState({
    totalStudents: 0,
    activeStudents: 0,
    inactiveStudents: 0,
    suspendedStudents: 0,
    verifiedStudents: 0,
    unverifiedStudents: 0,
  });

  // Close Action Menu on Outside Click
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (!event.target.closest("[data-student-action-menu]")) {
        setOpenActionMenuId(null);
      }
    };

    document.addEventListener("pointerdown", handleOutsideClick);

    return () => {
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, []);

  // Close Action Menu on Escape Key
  useEffect(() => {
    const handleEscapeKey = (event) => {
      if (event.key === "Escape") {
        setOpenActionMenuId(null);
      }
    };

    document.addEventListener("keydown", handleEscapeKey);

    return () => {
      document.removeEventListener("keydown", handleEscapeKey);
    };
  }, []);

  // Verify Admin
  useEffect(() => {
    let isMounted = true;

    const verifyAdmin = async () => {
      try {
        const response = await api.get("/auth/me");
        const user = response.data.user;

        if (!user || user.role !== "college_admin") {
          await Swal.fire({
            icon: "error",
            title: "Access Denied",
            text: "Only college administrators can access this page.",
            confirmButtonColor: "#4f46e5",
          });

          router.replace("/dashboard");
          return;
        }

        if (isMounted) {
          setIsAdminVerified(true);
        }
      } catch (error) {
        console.error("Admin verification error:", error);

        if (isMounted) {
          router.replace("/");
        }
      }
    };

    verifyAdmin();

    return () => {
      isMounted = false;
    };
  }, [router]);

  // Fetch Departments
  useEffect(() => {
    if (!isAdminVerified) return;

    const fetchDepartments = async () => {
      try {
        const response = await departmentService.getAllDepartments();
        setDepartments(response.departments || []);
      } catch (error) {
        console.error("Departments loading error:", error);
      }
    };

    fetchDepartments();
  }, [isAdminVerified]);

  // Search Debounce
  useEffect(() => {
    const timer = setTimeout(() => {
      setSearch(searchInput.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timer);
  }, [searchInput]);

  // Fetch Students
  const fetchStudents = useCallback(async () => {
    try {
      setLoading(true);

      const response = await studentService.getAllStudents({
        page,
        limit: 10,
        search: search || undefined,
        status: statusFilter || undefined,
        department: departmentFilter || undefined,
      });

      setStudents(response.students || []);

      setStats(
        response.stats || {
          totalStudents: 0,
          activeStudents: 0,
          inactiveStudents: 0,
          suspendedStudents: 0,
          verifiedStudents: 0,
          unverifiedStudents: 0,
        }
      );

      setPagination(
        response.pagination || {
          totalStudents: 0,
          totalPages: 1,
          currentPage: 1,
          limit: 10,
        }
      );
    } catch (error) {
      console.error("Students loading error:", error);

      if (error.response?.status === 401) {
        router.replace("/");
        return;
      }

      if (error.response?.status === 403) {
        Swal.fire({
          icon: "error",
          title: "Access Denied",
          text: "You are not authorized to view students.",
          confirmButtonColor: "#4f46e5",
        });

        router.replace("/dashboard");
        return;
      }

      Swal.fire({
        icon: "error",
        title: "Unable to Load Students",
        text:
          error.response?.data?.message ||
          "Something went wrong while loading students.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setLoading(false);
    }
  }, [page, search, statusFilter, departmentFilter, router]);

  useEffect(() => {
    if (!isAdminVerified) return;

    fetchStudents();
  }, [isAdminVerified, fetchStudents]);

  // Create Student
  const handleCreateStudent = async (e) => {
    e.preventDefault();

    if (
      !studentForm.name.trim() ||
      !studentForm.email.trim() ||
      !studentForm.password
    ) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill in all required fields.",
      });
      return;
    }

    if (studentForm.password.length < 8) {
      Swal.fire({
        icon: "warning",
        title: "Weak Password",
        text: "Password must be at least 8 characters long.",
      });
      return;
    }

    try {
      setCreatingStudent(true);

      await studentService.createStudent({
        name: studentForm.name.trim(),
        email: studentForm.email.trim(),
        password: studentForm.password,
        departmentId: studentForm.departmentId || undefined,
      });

      await Swal.fire({
        icon: "success",
        title: "Student Created!",
        text: "The student account has been created successfully.",
        confirmButtonColor: "#4f46e5",
      });

      setShowCreateModal(false);

      setStudentForm({
        name: "",
        email: "",
        password: "",
        departmentId: "",
      });

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchStudents();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Creation Failed",
        text:
          error.response?.data?.message ||
          "Unable to create student. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setCreatingStudent(false);
    }
  };

  // Activate / Deactivate Student
  const handleToggleStudentStatus = async (student) => {
    if (student.status === "suspended") return;

    const nextStatus =
      student.status === "active" ? "inactive" : "active";

    const action =
      nextStatus === "active" ? "Activate" : "Deactivate";

    const result = await Swal.fire({
      title: `${action} Student?`,
      text: `Are you sure you want to ${action.toLowerCase()} ${student.name}?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: action,
      cancelButtonText: "Cancel",
      confirmButtonColor:
        nextStatus === "active" ? "#059669" : "#d97706",
    });

    if (!result.isConfirmed) return;

    try {
      setUpdatingStatusId(student._id);
      setOpenActionMenuId(null);

      await studentService.updateStudent(student._id, {
        status: nextStatus,
      });

      await Swal.fire({
        icon: "success",
        title: `Student ${
          nextStatus === "active" ? "Activated" : "Deactivated"
        }`,
        text: `${student.name} has been ${
          nextStatus === "active" ? "activated" : "deactivated"
        } successfully.`,
        timer: 1800,
        showConfirmButton: false,
      });

      await fetchStudents();
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Status Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update student status.",
      });
    } finally {
      setUpdatingStatusId(null);
    }
  };

  // Open Edit Modal
  const openEditModal = (student) => {
    setOpenActionMenuId(null);
    setSelectedStudent(student);

    setEditStudentForm({
      name: student.name || "",
      email: student.email || "",
      departmentId:
        student.departmentId?._id ||
        student.departmentId ||
        "",
    });

    setShowEditModal(true);
  };

  // Update Student
  const handleUpdateStudent = async (e) => {
    e.preventDefault();

    if (!selectedStudent) return;

    if (
      !editStudentForm.name.trim() ||
      !editStudentForm.email.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Name and email are required.",
      });
      return;
    }

    try {
      setEditingStudent(true);

      await studentService.updateStudent(selectedStudent._id, {
        name: editStudentForm.name.trim(),
        email: editStudentForm.email.trim(),
        departmentId: editStudentForm.departmentId || null,
      });

      await Swal.fire({
        icon: "success",
        title: "Student Updated!",
        text: "Student details updated successfully.",
        confirmButtonColor: "#4f46e5",
      });

      setShowEditModal(false);
      setSelectedStudent(null);

      if (page !== 1) {
        setPage(1);
      } else {
        await fetchStudents();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update student details.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setEditingStudent(false);
    }
  };

  // Delete Student - Soft Delete API
  const handleDeleteStudent = async (student) => {
    setOpenActionMenuId(null);

    const result = await Swal.fire({
      title: "Delete Student?",
      html: `Are you sure you want to delete <strong>${student.name}</strong>?<br/><br/>This student will no longer appear in the student records.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
      reverseButtons: true,
    });

    if (!result.isConfirmed) return;

    try {
      setDeletingStudentId(student._id);

      await studentService.deleteStudent(student._id);

      await Swal.fire({
        icon: "success",
        title: "Student Deleted",
        text: `${student.name} has been deleted successfully.`,
        timer: 1800,
        showConfirmButton: false,
      });

      if (students.length === 1 && page > 1) {
        setPage((prev) => prev - 1);
      } else {
        await fetchStudents();
      }
    } catch (error) {
      Swal.fire({
        icon: "error",
        title: "Delete Failed",
        text:
          error.response?.data?.message ||
          "Unable to delete this student. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setDeletingStudentId(null);
    }
  };

  // View Student
  const handleViewStudent = (studentId) => {
    setOpenActionMenuId(null);
    router.push(`/admin/students/${studentId}`);
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  // Student Initials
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

  // Status Styles
  const getStatusStyle = (status) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700 hover:bg-emerald-100";
      case "inactive":
        return "bg-amber-50 text-amber-700 hover:bg-amber-100";
      case "suspended":
        return "bg-red-50 text-red-700";
      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  // Format Status
  const formatStatus = (status) => {
    if (!status) return "Unknown";
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  // Clear Filters
  const clearFilters = () => {
    setSearchInput("");
    setSearch("");
    setStatusFilter("");
    setDepartmentFilter("");
    setPage(1);
  };

  // Export Students
  const exportStudents = async () => {
    try {
      Swal.fire({
        title: "Preparing CSV...",
        text: "Please wait while all student records are fetched.",
        allowOutsideClick: false,
        didOpen: () => Swal.showLoading(),
      });

      const exportLimit = 100;

      const firstResponse = await studentService.getAllStudents({
        page: 1,
        limit: exportLimit,
        search: search || undefined,
        status: statusFilter || undefined,
        department: departmentFilter || undefined,
      });

      const allStudents = [...(firstResponse.students || [])];

      const totalPages = firstResponse.pagination?.totalPages || 1;

      for (let currentPage = 2; currentPage <= totalPages; currentPage++) {
        const response = await studentService.getAllStudents({
          page: currentPage,
          limit: exportLimit,
          search: search || undefined,
          status: statusFilter || undefined,
          department: departmentFilter || undefined,
        });

        allStudents.push(...(response.students || []));
      }

      if (allStudents.length === 0) {
        Swal.fire({
          icon: "info",
          title: "No Students",
          text: "There are no student records to export.",
        });
        return;
      }

      const headers = [
        "Name",
        "Email",
        "Department",
        "Status",
        "Email Verified",
        "Registration Date",
      ];

      const rows = allStudents.map((student) => [
        student.name,
        student.email,
        student.departmentId?.name || "Not Assigned",
        student.status,
        student.isEmailVerified ? "Yes" : "No",
        formatDate(student.createdAt),
      ]);

      const escapeCsvValue = (value) => {
        let safeValue = String(value ?? "");

        // Prevent spreadsheet formula injection.
        if (/^[=+\-@\t\r]/.test(safeValue)) {
          safeValue = `'${safeValue}`;
        }

        return `"${safeValue.replace(/"/g, '""')}"`;
      };

      const csvContent = [headers, ...rows]
        .map((row) => row.map(escapeCsvValue).join(","))
        .join("\n");

      const blob = new Blob(["\uFEFF", csvContent], {
        type: "text/csv;charset=utf-8;",
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = "campuscare-students.csv";

      document.body.appendChild(link);
      link.click();
      link.remove();

      URL.revokeObjectURL(url);

      Swal.fire({
        icon: "success",
        title: "Export Successful",
        text: `${allStudents.length} student records exported successfully.`,
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      console.error("CSV export error:", error);

      Swal.fire({
        icon: "error",
        title: "Export Failed",
        text:
          error.response?.data?.message ||
          "Unable to export student records. Please try again.",
        confirmButtonColor: "#4f46e5",
      });
    }
  };

  // Statistics
  const statCards = [
    {
      title: "Total Students",
      value: stats.totalStudents,
      icon: Users,
      color: "bg-indigo-50 text-indigo-600",
    },
    {
      title: "Active Students",
      value: stats.activeStudents,
      icon: UserCheck,
      color: "bg-emerald-50 text-emerald-600",
    },
    {
      title: "Inactive Students",
      value: stats.inactiveStudents,
      icon: UserX,
      color: "bg-amber-50 text-amber-600",
    },
    {
      title: "Verified Students",
      value: stats.verifiedStudents,
      icon: ShieldCheck,
      color: "bg-blue-50 text-blue-600",
    },
  ];

  // Reusable Actions Menu
  const renderActionsMenu = (student) => (
    <div className="relative flex justify-end" data-student-action-menu>
      <button
        type="button"
        onClick={() =>
          setOpenActionMenuId((prev) =>
            prev === student._id ? null : student._id
          )
        }
        disabled={deletingStudentId === student._id}
        aria-label={`Actions for ${student.name}`}
        aria-expanded={openActionMenuId === student._id}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700 disabled:opacity-50"
      >
        {deletingStudentId === student._id ? (
          <RefreshCw size={17} className="animate-spin" />
        ) : (
          <MoreVertical size={19} />
        )}
      </button>

      {openActionMenuId === student._id && (
        <div className="absolute right-0 top-11 z-30 w-44 overflow-hidden rounded-xl border border-slate-200 bg-white py-1 shadow-xl">
          <button
            type="button"
            onClick={() => handleViewStudent(student._id)}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700"
          >
            <Eye size={16} />
            View
          </button>

          <button
            type="button"
            onClick={() => openEditModal(student)}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-slate-700 transition hover:bg-amber-50 hover:text-amber-700"
          >
            <Pencil size={16} />
            Edit
          </button>

          <div className="my-1 border-t border-slate-100" />

          <button
            type="button"
            onClick={() => handleDeleteStudent(student)}
            className="flex w-full items-center gap-3 px-4 py-2.5 text-left text-sm font-medium text-red-600 transition hover:bg-red-50"
          >
            <Trash2 size={16} />
            Delete
          </button>
        </div>
      )}
    </div>
  );

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-5 sm:p-8">

        {/* Page Heading */}
        <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              All Students
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and manage student information in your college.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              onClick={() => setShowCreateModal(true)}
              disabled={!isAdminVerified}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-50"
            >
              <Plus size={17} />
              Add Student
            </button>

            <button
              onClick={clearFilters}
              className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              <Filter size={17} />
              Clear Filters
            </button>

            <button
              onClick={exportStudents}
              className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>
        </div>

        {/* Statistics */}
        <div className="mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4">
          {statCards.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${item.color}`}
                >
                  <Icon size={20} />
                </div>

                <h3 className="mt-4 text-2xl font-bold text-slate-900">
                  {item.value}
                </h3>

                <p className="mt-1 text-xs font-medium text-slate-500">
                  {item.title}
                </p>
              </div>
            );
          })}
        </div>

        {/* Students Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

          {/* Search and Filters */}
          <div className="flex flex-col gap-4 border-b border-slate-100 p-5 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="font-bold text-slate-900">Student Records</h3>
              <p className="mt-1 text-xs text-slate-400">
                {pagination.totalStudents} total students
              </p>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="relative">
                <Search
                  size={17}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  type="text"
                  placeholder="Search name or email..."
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
              >
                <option value="">All Status</option>
                <option value="active">Active</option>
                <option value="inactive">Inactive</option>
                <option value="suspended">Suspended</option>
              </select>

              <select
                value={departmentFilter}
                onChange={(e) => {
                  setDepartmentFilter(e.target.value);
                  setPage(1);
                }}
                className="rounded-xl border border-slate-200 px-3 py-2.5 text-sm text-slate-600 outline-none focus:border-indigo-400"
              >
                <option value="">All Departments</option>
                {departments.map((department) => (
                  <option key={department._id} value={department._id}>
                    {department.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Desktop Table */}
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  <th className="px-6 py-4">Student</th>
                  <th className="px-6 py-4">Department</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4">Verification</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {!isAdminVerified || loading ? (
                  <tr>
                    <td colSpan="6" className="py-16 text-center">
                      <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
                      <p className="mt-3 text-sm text-slate-400">
                        {!isAdminVerified
                          ? "Verifying administrator..."
                          : "Loading students..."}
                      </p>
                    </td>
                  </tr>
                ) : students.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="py-16 text-center text-sm text-slate-400"
                    >
                      No students found.
                    </td>
                  </tr>
                ) : (
                  students.map((student) => (
                    <tr
                      key={student._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                            {getInitials(student.name)}
                          </div>

                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-slate-800">
                              {student.name}
                            </p>
                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <Mail size={12} />
                              {student.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-5">
                        <p className="text-sm font-medium text-slate-700">
                          {student.departmentId?.name || "Not Assigned"}
                        </p>
                        {student.departmentId?.code && (
                          <p className="mt-1 text-xs text-slate-400">
                            {student.departmentId.code}
                          </p>
                        )}
                      </td>

                      <td className="px-6 py-5">
                        <button
                          type="button"
                          onClick={() =>
                            handleToggleStudentStatus(student)
                          }
                          disabled={
                            updatingStatusId === student._id ||
                            student.status === "suspended"
                          }
                          title={
                            student.status === "suspended"
                              ? "Suspended accounts cannot be changed here"
                              : `Click to ${
                                  student.status === "active"
                                    ? "deactivate"
                                    : "activate"
                                } student`
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-70 ${getStatusStyle(
                            student.status
                          )}`}
                        >
                          {updatingStatusId === student._id && (
                            <RefreshCw
                              size={12}
                              className="animate-spin"
                            />
                          )}
                          {formatStatus(student.status)}
                        </button>
                      </td>

                      <td className="px-6 py-5">
                        {student.isEmailVerified ? (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                            <ShieldCheck size={16} />
                            Verified
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600">
                            <ShieldAlert size={16} />
                            Not Verified
                          </span>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-6 py-5">
                        <span className="flex items-center gap-2 text-sm text-slate-500">
                          <CalendarDays size={15} />
                          {formatDate(student.createdAt)}
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        {renderActionsMenu(student)}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile Student Cards */}
          <div className="space-y-4 p-4 md:hidden">
            {!isAdminVerified || loading ? (
              <p className="py-10 text-center text-sm text-slate-400">
                {!isAdminVerified
                  ? "Verifying administrator..."
                  : "Loading students..."}
              </p>
            ) : students.length === 0 ? (
              <p className="py-10 text-center text-sm text-slate-400">
                No students found.
              </p>
            ) : (
              students.map((student) => (
                <div
                  key={student._id}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-indigo-100 font-bold text-indigo-700">
                        {getInitials(student.name)}
                      </div>

                      <div className="min-w-0">
                        <h3 className="truncate text-sm font-bold text-slate-800">
                          {student.name}
                        </h3>
                        <p className="mt-1 truncate text-xs text-slate-400">
                          {student.email}
                        </p>
                      </div>
                    </div>

                    {renderActionsMenu(student)}
                  </div>

                  <div className="mt-4 grid grid-cols-2 gap-4 border-t border-slate-100 pt-4">
                    <div>
                      <p className="text-xs text-slate-400">Department</p>
                      <p className="mt-1 text-sm font-semibold text-slate-700">
                        {student.departmentId?.name || "Not Assigned"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Status</p>
                      <button
                        type="button"
                        onClick={() =>
                          handleToggleStudentStatus(student)
                        }
                        disabled={
                          updatingStatusId === student._id ||
                          student.status === "suspended"
                        }
                        className={`mt-1 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-70 ${getStatusStyle(
                          student.status
                        )}`}
                      >
                        {updatingStatusId === student._id && (
                          <RefreshCw
                            size={11}
                            className="animate-spin"
                          />
                        )}
                        {formatStatus(student.status)}
                      </button>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">
                        Verification
                      </p>
                      <p
                        className={`mt-1 inline-flex items-center gap-1 text-xs font-semibold ${
                          student.isEmailVerified
                            ? "text-emerald-600"
                            : "text-amber-600"
                        }`}
                      >
                        {student.isEmailVerified ? (
                          <ShieldCheck size={14} />
                        ) : (
                          <ShieldAlert size={14} />
                        )}
                        {student.isEmailVerified
                          ? "Verified"
                          : "Not Verified"}
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-slate-400">Joined Date</p>
                      <p className="mt-1 text-sm font-medium text-slate-700">
                        {formatDate(student.createdAt)}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Pagination */}
          <div className="flex flex-col items-center justify-between gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row">
            <p className="text-xs text-slate-400">
              Showing {students.length} of {pagination.totalStudents} students
              <span className="ml-2">
                (Page {pagination.currentPage || page} of{" "}
                {pagination.totalPages || 1})
              </span>
            </p>

            <div className="flex items-center gap-2">
              <button
                disabled={page <= 1 || loading}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <button
                disabled={
                  page >= (pagination.totalPages || 1) || loading
                }
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </section>

        {/* Create Student Modal */}
        {showCreateModal && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Add New Student
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Create a student account for your college.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <form
                onSubmit={handleCreateStudent}
                className="space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={studentForm.name}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        name: e.target.value,
                      })
                    }
                    placeholder="Enter student name"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={studentForm.email}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        email: e.target.value,
                      })
                    }
                    placeholder="student@example.com"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Password *
                  </label>
                  <input
                    type="password"
                    required
                    minLength={8}
                    value={studentForm.password}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        password: e.target.value,
                      })
                    }
                    placeholder="Minimum 8 characters"
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={studentForm.departmentId}
                    onChange={(e) =>
                      setStudentForm({
                        ...studentForm,
                        departmentId: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">
                      Select Department (Optional)
                    </option>
                    {departments.map((department) => (
                      <option
                        key={department._id}
                        value={department._id}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    disabled={creatingStudent}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={creatingStudent}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {creatingStudent ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        Creating...
                      </>
                    ) : (
                      <>
                        <Plus size={16} />
                        Create Student
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Edit Student Modal */}
        {showEditModal && selectedStudent && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl">
              <div className="mb-6 flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-bold text-slate-900">
                    Edit Student
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Update student account details.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedStudent(null);
                  }}
                  className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
                >
                  <X size={20} />
                </button>
              </div>

              <form
                onSubmit={handleUpdateStudent}
                className="space-y-4"
              >
                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Student Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={editStudentForm.name}
                    onChange={(e) =>
                      setEditStudentForm({
                        ...editStudentForm,
                        name: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    required
                    value={editStudentForm.email}
                    onChange={(e) =>
                      setEditStudentForm({
                        ...editStudentForm,
                        email: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Department
                  </label>
                  <select
                    value={editStudentForm.departmentId}
                    onChange={(e) =>
                      setEditStudentForm({
                        ...editStudentForm,
                        departmentId: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                  >
                    <option value="">Not Assigned</option>
                    {departments.map((department) => (
                      <option
                        key={department._id}
                        value={department._id}
                      >
                        {department.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col-reverse gap-3 pt-3 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setShowEditModal(false);
                      setSelectedStudent(null);
                    }}
                    disabled={editingStudent}
                    className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={editingStudent}
                    className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {editingStudent ? (
                      <>
                        <RefreshCw size={16} className="animate-spin" />
                        Updating...
                      </>
                    ) : (
                      <>
                        <Pencil size={16} />
                        Save Changes
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Footer */}
        <p className="mt-5 text-center text-xs text-slate-400">
          CampusCare AI · Student Management System
        </p>
      </div>
    </main>
  );
}
