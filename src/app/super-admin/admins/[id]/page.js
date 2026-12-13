
"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import Swal from "sweetalert2";

import {
  ArrowLeft,
  Pencil,
  Save,
  XCircle,
  Mail,
  Phone,
  Building,
  ShieldCheck,
  CalendarDays,
  RefreshCw,
  Users,
} from "lucide-react";

import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function AdminDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();

  const adminId = params.id;
  const editMode = searchParams.get("edit") === "true";

  const [admin, setAdmin] = useState(null);
  const [colleges, setColleges] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [isEditing, setIsEditing] = useState(editMode);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    collegeId: "",
  });

  // Fetch Admin Details
  const fetchAdminDetails = useCallback(async () => {
    try {
      setLoading(true);

      const [adminResponse, collegeResponse] = await Promise.all([
        api.get(`/admins/${adminId}`),
        api.get("/colleges"),
      ]);

      const adminData =
        adminResponse.data.admin ||
        adminResponse.data.data ||
        adminResponse.data;

      const collegeData =
        collegeResponse.data.colleges ||
        collegeResponse.data.data ||
        collegeResponse.data;

      setAdmin(adminData);
      setColleges(Array.isArray(collegeData) ? collegeData : []);

      setFormData({
        name: adminData.name || "",
        email: adminData.email || "",
        collegeId:
          adminData.collegeId?._id ||
          adminData.collegeId ||
          "",
      });
    } catch (error) {
      console.error("Fetch admin details error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Admin",
        text:
          error.response?.data?.message ||
          "Admin details could not be loaded.",
        confirmButtonColor: "#4f46e5",
      });

      router.replace("/super-admin/admins");
    } finally {
      setLoading(false);
    }
  }, [adminId, router]);

  // Verify Super Admin
  useEffect(() => {
    const verifyUser = async () => {
      try {
        const response = await api.get("/auth/me");

        const user =
          response.data.user ||
          response.data.data?.user ||
          response.data.data ||
          response.data;

        if (user?.role !== "platform_super_admin") {
          await denyAccessAndRedirect(
            router,
            user,
            "platform_super_admin"
          );
          return;
        }

        await fetchAdminDetails();
      } catch (error) {
        console.error("Auth verification error:", error);
        router.replace("/");
      } finally {
        setCheckingAuth(false);
      }
    };

    if (adminId) {
      verifyUser();
    }
  }, [adminId, router, fetchAdminDetails]);

  // URL edit mode synchronization
  useEffect(() => {
    Promise.resolve().then(() => setIsEditing(editMode));
  }, [editMode]);

  // Form Input Change
  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Save Admin Changes
  const handleUpdate = async (event) => {
    event.preventDefault();

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.collegeId
    ) {
      Swal.fire({
        icon: "warning",
        title: "Required Fields",
        text: "Please fill all required fields.",
        confirmButtonColor: "#4f46e5",
      });

      return;
    }

    try {
      setSaving(true);

      await api.patch(`/admins/${adminId}`, {
        name: formData.name.trim(),
        email: formData.email.trim(),
        collegeId: formData.collegeId,
      });

      await fetchAdminDetails();

      setIsEditing(false);

      router.replace(`/super-admin/admins/${adminId}`);

      Swal.fire({
        icon: "success",
        title: "Admin Updated",
        text: "Admin details updated successfully.",
        confirmButtonColor: "#4f46e5",
      });
    } catch (error) {
      console.error("Update admin error:", error);

      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          error.response?.data?.message ||
          "Unable to update admin details.",
        confirmButtonColor: "#4f46e5",
      });
    } finally {
      setSaving(false);
    }
  };

  // Cancel Editing
  const handleCancelEdit = () => {
    setFormData({
      name: admin?.name || "",
      email: admin?.email || "",
      collegeId:
        admin?.collegeId?._id ||
        admin?.collegeId ||
        "",
    });

    setIsEditing(false);
    router.replace(`/super-admin/admins/${adminId}`);
  };

  // Open Edit Mode
  const handleOpenEdit = () => {
    setIsEditing(true);
    router.replace(`/super-admin/admins/${adminId}?edit=true`);
  };

  // Format Date
  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  if (checkingAuth || loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />

          <p className="mt-4 text-sm text-slate-500">
            Loading admin details...
          </p>
        </div>
      </div>
    );
  }

  if (!admin) return null;

  return (
    <div className="mx-auto max-w-7xl">

      {/* Back Button */}
      <button
        onClick={() => router.push("/super-admin/admins")}
        className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
      >
        <ArrowLeft size={18} />
        Back to Admins
      </button>

      {/* Page Heading */}
      <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEditing ? "Edit Admin" : "Admin Profile"}
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            View and manage administrator information.
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleOpenEdit}
            className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
          >
            <Pencil size={17} />
            Edit Admin
          </button>
        )}
      </div>

      {/* Profile Card */}
      <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

        {/* Profile Header */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl border border-white/20 bg-white/20 text-3xl font-bold text-white">
              {admin.name
                ?.split(" ")
                .slice(0, 2)
                .map((word) => word[0])
                .join("")
                .toUpperCase() || "AD"}
            </div>

            <div className="text-white">
              <h2 className="text-2xl font-bold">
                {admin.name}
              </h2>

              <p className="mt-1 text-sm text-indigo-100">
                College Administrator
              </p>

              <span
                className={`mt-3 inline-flex rounded-full px-3 py-1 text-xs font-bold ${
                  admin.status === "active"
                    ? "bg-emerald-100 text-emerald-800"
                    : admin.status === "suspended"
                    ? "bg-red-100 text-red-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {admin.status?.toUpperCase() || "UNKNOWN"}
              </span>
            </div>
          </div>
        </div>

        <div className="p-6 sm:p-8">

          {/* Edit Form */}
          {isEditing ? (
            <form onSubmit={handleUpdate}>
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                  Update Admin Information
                </h3>

                <p className="mt-1 text-sm text-slate-400">
                  Update the fields below and save your changes.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">

                <FormField label="Full Name">
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    placeholder="Enter admin name"
                  />
                </FormField>

                <FormField label="Email Address">
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                    placeholder="Enter email address"
                  />
                </FormField>

                <FormField label="Assigned College">
                  <select
                    name="collegeId"
                    value={formData.collegeId}
                    onChange={handleChange}
                    required
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-50"
                  >
                    <option value="">Select College</option>

                    {colleges.map((college) => (
                      <option
                        key={college._id}
                        value={college._id}
                      >
                        {college.name} ({college.code})
                      </option>
                    ))}
                  </select>
                </FormField>
              </div>

              {/* Form Actions */}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  {saving ? (
                    <RefreshCw size={17} className="animate-spin" />
                  ) : (
                    <Save size={17} />
                  )}

                  {saving ? "Saving..." : "Save Changes"}
                </button>

                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={saving}
                  className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  <XCircle size={17} />
                  Cancel
                </button>
              </div>
            </form>
          ) : (
            <>
              <div className="mb-6">
                <h3 className="text-lg font-bold text-slate-900">
                  Personal Information
                </h3>
              </div>

              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <InfoField
                  icon={<Users size={18} />}
                  label="Full Name"
                  value={admin.name}
                />

                <InfoField
                  icon={<Mail size={18} />}
                  label="Email Address"
                  value={admin.email}
                />

                <InfoField
                  icon={<Building size={18} />}
                  label="Assigned College"
                  value={admin.collegeId?.name || "Not assigned"}
                />

                <InfoField
                  icon={<ShieldCheck size={18} />}
                  label="College Code"
                  value={admin.collegeId?.code || "N/A"}
                />

                <InfoField
                  icon={<ShieldCheck size={18} />}
                  label="Account Role"
                  value={admin.role || "college_admin"}
                />

                <InfoField
                  icon={<CalendarDays size={18} />}
                  label="Registered On"
                  value={formatDate(admin.createdAt)}
                />

                <InfoField
                  icon={<ShieldCheck size={18} />}
                  label="Email Verification"
                  value={
                    admin.isEmailVerified
                      ? "Verified"
                      : "Not Verified"
                  }
                />

                <InfoField
                  icon={<Phone size={18} />}
                  label="Account Status"
                  value={admin.status || "Unknown"}
                />
              </div>
            </>
          )}
        </div>
      </section>

      <p className="mt-6 text-center text-xs text-slate-400">
        © 2026 CampusCare AI. All rights reserved.
      </p>
    </div>
  );
}

// Information Field
function InfoField({ icon, label, value }) {
  return (
    <div className="flex items-start gap-3">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
        {icon}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium text-slate-400">
          {label}
        </p>

        <p className="mt-1 break-words text-sm font-semibold text-slate-800">
          {value || "N/A"}
        </p>
      </div>
    </div>
  );
}

// Form Field
function FormField({ label, children }) {
  return (
    <div>
      <label className="mb-2 block text-sm font-semibold text-slate-700">
        {label}
      </label>

      {children}
    </div>
  );
}
