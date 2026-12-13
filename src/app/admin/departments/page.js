
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  MoreVertical,
  UserPlus,
  Power,
  X,
  Users,
  CheckCircle2,
  XCircle,
  Loader2,
} from "lucide-react";
import Swal from "sweetalert2";
import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function DepartmentsPage() {
  const router = useRouter();

  const [departments, setDepartments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [openMenu, setOpenMenu] = useState(null);
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const [showDepartmentModal, setShowDepartmentModal] = useState(false);
  const [showHODModal, setShowHODModal] = useState(false);
  const [editingDepartment, setEditingDepartment] = useState(null);
  const [selectedDepartment, setSelectedDepartment] = useState(null);
  const [saving, setSaving] = useState(false);

  const [departmentForm, setDepartmentForm] = useState({
    name: "",
    code: "",
    description: "",
  });

  const [hodForm, setHodForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  const fetchDepartments = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/departments");
      const data = response.data;

      setDepartments(
        Array.isArray(data.departments)
          ? data.departments
          : Array.isArray(data.data)
          ? data.data
          : []
      );
    } catch (error) {
      console.error("Departments fetch error:", error);

      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to load departments.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  }, []);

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

  useEffect(() => {
    if (!isAdminVerified) return;

    Promise.resolve().then(fetchDepartments);
  }, [isAdminVerified, fetchDepartments]);

  const filteredDepartments = departments.filter((department) => {
    const query = search.toLowerCase();

    return (
      department.name?.toLowerCase().includes(query) ||
      department.code?.toLowerCase().includes(query) ||
      department.description?.toLowerCase().includes(query)
    );
  });

  const activeCount = departments.filter(
    (department) => department.status === "active"
  ).length;

  const inactiveCount = departments.filter(
    (department) => department.status !== "active"
  ).length;

  const openAddModal = () => {
    setEditingDepartment(null);
    setDepartmentForm({ name: "", code: "", description: "" });
    setShowDepartmentModal(true);
  };

  const openEditModal = (department) => {
    setEditingDepartment(department);
    setDepartmentForm({
      name: department.name || "",
      code: department.code || "",
      description: department.description || "",
    });
    setOpenMenu(null);
    setShowDepartmentModal(true);
  };

  const saveDepartment = async (event) => {
    event.preventDefault();

    if (!departmentForm.name.trim() || !departmentForm.code.trim()) {
      Swal.fire("Required", "Department name and code are required.", "warning");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: departmentForm.name.trim(),
        code: departmentForm.code.trim().toUpperCase(),
        description: departmentForm.description.trim(),
      };

      if (editingDepartment) {
        await api.patch(`/departments/${editingDepartment._id}`, payload);
      } else {
        await api.post("/departments", payload);
      }

      setShowDepartmentModal(false);

      await Swal.fire(
        "Success",
        editingDepartment
          ? "Department updated successfully."
          : "Department created successfully.",
        "success"
      );

      fetchDepartments();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to save department.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  const toggleDepartmentStatus = async (department) => {
    const newStatus =
      department.status === "active" ? "inactive" : "active";

    setOpenMenu(null);

    const result = await Swal.fire({
      title: `${newStatus === "active" ? "Activate" : "Deactivate"} department?`,
      text: `${department.name} will be marked ${newStatus}.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, continue",
      cancelButtonText: "Cancel",
    });

    if (!result.isConfirmed) return;

    try {
      await api.patch(`/departments/${department._id}/status`, {
        status: newStatus,
      });

      await Swal.fire("Success", `Department ${newStatus}.`, "success");
      fetchDepartments();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to update department status.",
        "error"
      );
    }
  };

  const openHODModal = (department) => {
    setSelectedDepartment(department);
    setHodForm({ name: "", email: "", password: "" });
    setOpenMenu(null);
    setShowHODModal(true);
  };

  const createHOD = async (event) => {
    event.preventDefault();

    if (!hodForm.name.trim() || !hodForm.email.trim() || !hodForm.password) {
      Swal.fire("Required", "Please fill all HOD details.", "warning");
      return;
    }

    try {
      setSaving(true);

      await api.post(`/departments/${selectedDepartment._id}/hod`, {
        name: hodForm.name.trim(),
        email: hodForm.email.trim(),
        password: hodForm.password,
      });

      setShowHODModal(false);

      await Swal.fire(
        "Success",
        "HOD created and assigned successfully.",
        "success"
      );

      fetchDepartments();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message || "Unable to create HOD.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  if (!isAdminVerified) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-100 border-t-blue-600" />
          <p className="mt-4 text-sm font-medium text-slate-500">
            Verifying administrator...
          </p>
        </div>
      </div>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl p-5 sm:p-8">
        {/* Page Heading */}
        <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="mb-2 flex items-center gap-2 text-sm font-medium text-blue-600">
              <Building2 size={17} />
              College Management
            </div>

            <h1 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Departments
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage departments and their Heads of Department.
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={fetchDepartments}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              Refresh
            </button>

            <button
              onClick={openAddModal}
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus size={17} />
              Add Department
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="mb-7 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            title="Total Departments"
            value={departments.length}
            icon={<Building2 size={21} />}
            color="blue"
          />

          <StatCard
            title="Active Departments"
            value={activeCount}
            icon={<CheckCircle2 size={21} />}
            color="green"
          />

          <StatCard
            title="Inactive Departments"
            value={inactiveCount}
            icon={<XCircle size={21} />}
            color="red"
          />
        </div>

        {/* Search */}
        <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4">
          <div className="relative max-w-md">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search department name or code..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>
        </div>

        {/* Department Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <div>
              <h2 className="font-bold text-slate-900">
                All Departments
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {filteredDepartments.length} departments found
              </p>
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-16">
              <Loader2 className="animate-spin text-blue-600" size={30} />
            </div>
          ) : filteredDepartments.length === 0 ? (
            <div className="px-5 py-16 text-center">
              <Building2 className="mx-auto mb-3 text-slate-300" size={42} />
              <h3 className="font-semibold text-slate-700">
                No departments found
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Add a department or change your search.
              </p>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-xs uppercase text-slate-500">
                    <tr>
                      <th className="px-5 py-4">Department</th>
                      <th className="px-5 py-4">Code</th>
                      <th className="px-5 py-4">Head of Department</th>
                      <th className="px-5 py-4">Status</th>
                      <th className="px-5 py-4 text-right">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-100">
                    {filteredDepartments.map((department) => (
                      <tr key={department._id} className="hover:bg-slate-50">
                        <td className="px-5 py-4">
                          <p className="font-semibold text-slate-800">
                            {department.name}
                          </p>
                          <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                            {department.description || "No description"}
                          </p>
                        </td>

                        <td className="px-5 py-4">
                          <span className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700">
                            {department.code}
                          </span>
                        </td>

                        <td className="px-5 py-4">
                          {department.hodId ? (
                            <div className="flex items-center gap-2">
                              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-xs font-bold text-blue-700">
                                {department.hodId.name?.charAt(0) || "H"}
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-700">
                                  {department.hodId.name || "Assigned"}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {department.hodId.email || ""}
                                </p>
                              </div>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-400">
                              Not assigned
                            </span>
                          )}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={department.status} />
                        </td>

                        <td className="px-5 py-4 text-right">
                          <ActionMenu
                            department={department}
                            openMenu={openMenu}
                            setOpenMenu={setOpenMenu}
                            onEdit={openEditModal}
                            onHOD={openHODModal}
                            onToggle={toggleDepartmentStatus}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="space-y-3 p-4 md:hidden">
                {filteredDepartments.map((department) => (
                  <div
                    key={department._id}
                    className="rounded-xl border border-slate-200 p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-slate-800">
                          {department.name}
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Code: {department.code}
                        </p>
                      </div>

                      <ActionMenu
                        department={department}
                        openMenu={openMenu}
                        setOpenMenu={setOpenMenu}
                        onEdit={openEditModal}
                        onHOD={openHODModal}
                        onToggle={toggleDepartmentStatus}
                      />
                    </div>

                    <div className="mt-3 flex items-center justify-between">
                      <div className="text-sm text-slate-600">
                        HOD: {department.hodId?.name || "Not assigned"}
                      </div>
                      <StatusBadge status={department.status} />
                    </div>

                    {department.description && (
                      <p className="mt-2 text-xs text-slate-500">
                        {department.description}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>

      {/* Add / Edit Department Modal */}
      {showDepartmentModal && (
        <Modal
          title={editingDepartment ? "Edit Department" : "Add Department"}
          onClose={() => setShowDepartmentModal(false)}
        >
          <form onSubmit={saveDepartment} className="space-y-4">
            <FormField label="Department Name">
              <input
                required
                value={departmentForm.name}
                onChange={(e) =>
                  setDepartmentForm({
                    ...departmentForm,
                    name: e.target.value,
                  })
                }
                placeholder="e.g. Computer Science"
                className="form-input"
              />
            </FormField>

            <FormField label="Department Code">
              <input
                required
                value={departmentForm.code}
                onChange={(e) =>
                  setDepartmentForm({
                    ...departmentForm,
                    code: e.target.value.toUpperCase(),
                  })
                }
                placeholder="e.g. CS"
                className="form-input"
              />
            </FormField>

            <FormField label="Description">
              <textarea
                rows={3}
                value={departmentForm.description}
                onChange={(e) =>
                  setDepartmentForm({
                    ...departmentForm,
                    description: e.target.value,
                  })
                }
                placeholder="Enter department description..."
                className="form-input"
              />
            </FormField>

            <ModalButtons
              saving={saving}
              onCancel={() => setShowDepartmentModal(false)}
              submitText={editingDepartment ? "Update Department" : "Create Department"}
            />
          </form>
        </Modal>
      )}

      {/* Create HOD Modal */}
      {showHODModal && (
        <Modal
          title="Create & Assign HOD"
          onClose={() => setShowHODModal(false)}
        >
          <div className="mb-4 rounded-xl bg-blue-50 p-3">
            <p className="text-xs font-medium text-blue-600">
              Selected Department
            </p>
            <p className="mt-1 font-bold text-blue-900">
              {selectedDepartment?.name}
            </p>
          </div>

          <form onSubmit={createHOD} className="space-y-4">
            <FormField label="HOD Name">
              <input
                required
                value={hodForm.name}
                onChange={(e) =>
                  setHodForm({ ...hodForm, name: e.target.value })
                }
                placeholder="Enter HOD name"
                className="form-input"
              />
            </FormField>

            <FormField label="HOD Email">
              <input
                required
                type="email"
                value={hodForm.email}
                onChange={(e) =>
                  setHodForm({ ...hodForm, email: e.target.value })
                }
                placeholder="hod@college.com"
                className="form-input"
              />
            </FormField>

            <FormField label="Temporary Password">
              <input
                required
                type="password"
                minLength={8}
                value={hodForm.password}
                onChange={(e) =>
                  setHodForm({ ...hodForm, password: e.target.value })
                }
                placeholder="Minimum 8 characters"
                className="form-input"
              />
            </FormField>

            <ModalButtons
              saving={saving}
              onCancel={() => setShowHODModal(false)}
              submitText="Create & Assign HOD"
            />
          </form>
        </Modal>
      )}

      <style jsx global>{`
        .form-input {
          width: 100%;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
          padding: 11px 13px;
          font-size: 14px;
          outline: none;
          background: white;
        }

        .form-input:focus {
          border-color: #3b82f6;
          box-shadow: 0 0 0 3px #dbeafe;
        }
      `}</style>
    </main>
  );
}

function StatCard({ title, value, icon, color }) {
  const styles = {
    blue: "bg-blue-50 text-blue-600",
    green: "bg-green-50 text-green-600",
    red: "bg-red-50 text-red-600",
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <div className={`rounded-xl p-2.5 ${styles[color]}`}>{icon}</div>
      </div>
      <p className="mt-4 text-3xl font-bold text-slate-900">{value}</p>
    </div>
  );
}

function StatusBadge({ status }) {
  const active = status === "active";

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
        active
          ? "bg-green-50 text-green-700"
          : "bg-red-50 text-red-700"
      }`}
    >
      {status || "inactive"}
    </span>
  );
}

function ActionMenu({
  department,
  openMenu,
  setOpenMenu,
  onEdit,
  onHOD,
  onToggle,
}) {
  const isOpen = openMenu === department._id;

  return (
    <div className="relative inline-block text-left">
      <button
        onClick={() => setOpenMenu(isOpen ? null : department._id)}
        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
        title="Actions"
      >
        <MoreVertical size={19} />
      </button>

      {isOpen && (
        <div className="absolute right-0 z-30 mt-1 w-48 rounded-xl border border-slate-200 bg-white p-1 text-left shadow-xl">
          <button
            onClick={() => onEdit(department)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            <Pencil size={15} /> Edit Department
          </button>

          {!department.hodId && (
            <button
              onClick={() => onHOD(department)}
              className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
            >
              <UserPlus size={15} /> Assign HOD
            </button>
          )}

          <button
            onClick={() => onToggle(department)}
            className="flex w-full items-center gap-2 rounded-lg px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50"
          >
            <Power size={15} />
            {department.status === "active" ? "Deactivate" : "Activate"}
          </button>
        </div>
      )}
    </div>
  );
}

function Modal({ title, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-4">
      <div className="my-auto w-full max-w-lg rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 className="font-bold text-slate-900">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-100"
          >
            <X size={19} />
          </button>
        </div>

        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-semibold text-slate-700">
        {label}
      </label>
      {children}
    </div>
  );
}

function ModalButtons({ saving, onCancel, submitText }) {
  return (
    <div className="flex justify-end gap-3 border-t border-slate-100 pt-4">
      <button
        type="button"
        onClick={onCancel}
        disabled={saving}
        className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
      >
        Cancel
      </button>

      <button
        type="submit"
        disabled={saving}
        className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
      >
        {saving && <Loader2 size={16} className="animate-spin" />}
        {submitText}
      </button>
    </div>
  );
}
