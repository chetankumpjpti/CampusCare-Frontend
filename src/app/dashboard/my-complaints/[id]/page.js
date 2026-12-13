"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Swal from "sweetalert2";

import {
  GraduationCap,
  ArrowLeft,
  FileText,
  CalendarDays,
  Clock,
  CheckCircle2,
  AlertCircle,
  XCircle,
  Tag,
  ShieldCheck,
  RefreshCw,
  Flag,
  UserRound,
  MessageSquare,
} from "lucide-react";

import { complaintService } from "@/services/complaintService";

export default function ComplaintDetails() {
  const router = useRouter();
  const params = useParams();

  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchComplaint = async () => {
    try {
      setLoading(true);

      const response = await complaintService.getComplaintById(params.id);

      setComplaint(response.complaint);
    } catch (error) {
      console.error("Complaint details error:", error);

      Swal.fire({
        icon: "error",
        title: "Unable to Load Complaint",
        text:
          error.response?.data?.message ||
          "Complaint details could not be loaded.",
        confirmButtonColor: "#4f46e5",
      }).then(() => {
        router.push("/dashboard/my-complaints");
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (params.id) {
      Promise.resolve().then(fetchComplaint);
    }
  }, [params.id]);

  const formatStatus = (status) => {
    if (!status) return "Unknown";

    return status
      .replace("_", " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());
  };

  const formatCategory = (category) => {
    if (!category) return "Other";

    return category.charAt(0).toUpperCase() + category.slice(1);
  };

  const formatDate = (date) => {
    if (!date || isNaN(new Date(date).getTime())) {
      return "Not available";
    }

    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusStyle = (status) => {
    switch (status) {
      case "pending":
        return "bg-amber-50 text-amber-700 border-amber-200";

      case "in_progress":
        return "bg-blue-50 text-blue-700 border-blue-200";

      case "resolved":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";

      case "rejected":
        return "bg-red-50 text-red-700 border-red-200";

      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock size={18} />;

      case "in_progress":
        return <RefreshCw size={18} />;

      case "resolved":
        return <CheckCircle2 size={18} />;

      case "rejected":
        return <XCircle size={18} />;

      default:
        return <AlertCircle size={18} />;
    }
  };

  const getPriorityStyle = (priority) => {
    switch (priority) {
      case "urgent":
        return "bg-red-50 text-red-700";

      case "high":
        return "bg-orange-50 text-orange-700";

      case "medium":
        return "bg-amber-50 text-amber-700";

      case "low":
        return "bg-emerald-50 text-emerald-700";

      default:
        return "bg-slate-100 text-slate-600";
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-100 border-t-indigo-600" />
        <p className="mt-4 text-sm font-medium text-slate-500">
          Loading complaint details...
        </p>
      </div>
    );
  }

  if (!complaint) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 sm:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-white">
              <GraduationCap size={25} />
            </div>

            <div>
              <h1 className="text-lg font-bold text-slate-900">
                CampusCare AI
              </h1>
              <p className="text-xs text-slate-500">
                Student Portal
              </p>
            </div>
          </div>

          <button
            onClick={() => router.push("/dashboard")}
            className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
          >
            Dashboard
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
        {/* Back Button */}
        <button
          onClick={() => router.push("/dashboard/my-complaints")}
          className="mb-6 flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-indigo-600"
        >
          <ArrowLeft size={17} />
          Back to My Complaints
        </button>

        {/* Page Heading */}
        <div className="mb-7">
          <p className="mb-2 text-sm font-semibold text-indigo-600">
            Complaint Management
          </p>

          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Complaint Details
          </h2>

          <p className="mt-2 text-sm text-slate-500">
            View the complete information and current status of your complaint.
          </p>
        </div>

        {/* Main Status Card */}
        <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-start">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                Complaint Title
              </p>

              <h3 className="mt-2 text-2xl font-bold text-slate-900">
                {complaint.title}
              </h3>

              <div className="mt-4 flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                  <Tag size={14} />
                  {formatCategory(complaint.category)}
                </span>

                <span className="text-xs text-slate-400">
                  ID: {complaint._id}
                </span>
              </div>
            </div>

            <div
              className={`inline-flex w-fit items-center gap-2 rounded-xl border px-4 py-3 text-sm font-bold ${getStatusStyle(
                complaint.status
              )}`}
            >
              {getStatusIcon(complaint.status)}
              {formatStatus(complaint.status)}
            </div>
          </div>
        </section>

        {/* Information Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {/* Description */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:col-span-2">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                <FileText size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Complaint Description
                </h3>
                <p className="text-xs text-slate-400">
                  Your submitted explanation
                </p>
              </div>
            </div>

            <div className="rounded-xl bg-slate-50 p-5">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-600">
                {complaint.description}
              </p>
            </div>
          </section>

          {/* Priority */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                <Flag size={20} />
              </div>

              <div>
                <h3 className="font-bold text-slate-900">
                  Priority
                </h3>
                <p className="text-xs text-slate-400">
                  Assigned priority
                </p>
              </div>
            </div>

            <span
              className={`inline-flex rounded-lg px-4 py-2 text-sm font-bold capitalize ${getPriorityStyle(
                complaint.priority
              )}`}
            >
              {complaint.priority || "Not assigned"}
            </span>
          </section>

          {/* Submission Date */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                <CalendarDays size={20} />
              </div>

              <h3 className="font-bold text-slate-900">
                Submitted On
              </h3>
            </div>

            <p className="mt-5 text-sm font-semibold text-slate-700">
              {formatDate(complaint.createdAt)}
            </p>
          </section>

          {/* Last Updated */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
                <RefreshCw size={20} />
              </div>

              <h3 className="font-bold text-slate-900">
                Last Updated
              </h3>
            </div>

            <p className="mt-5 text-sm font-semibold text-slate-700">
              {formatDate(complaint.updatedAt)}
            </p>
          </section>

          {/* Security Information */}
          <section className="rounded-2xl border border-emerald-100 bg-emerald-50 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <ShieldCheck size={22} className="text-emerald-600" />

              <h3 className="font-bold text-emerald-900">
                Secure Submission
              </h3>
            </div>

            <p className="mt-4 text-sm leading-6 text-emerald-800">
              Your complaint has been recorded in the campus complaint management system.
            </p>
          </section>
        </div>

        {/* Status Information */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="font-bold text-slate-900">
            Current Complaint Status
          </h3>

          <div className="mt-5 flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${getStatusStyle(
                complaint.status
              )}`}
            >
              {getStatusIcon(complaint.status)}
            </div>

            <div>
              <p className="font-semibold text-slate-800">
                {formatStatus(complaint.status)}
              </p>

              <p className="mt-1 text-sm leading-6 text-slate-500">
                {complaint.status === "pending" &&
                  "Your complaint has been submitted and is waiting for review."}

                {complaint.status === "in_progress" &&
                  "The administration is currently working on your complaint."}

                {complaint.status === "resolved" &&
                  "Your complaint has been marked as resolved."}

                {complaint.status === "rejected" &&
                  "Your complaint has been rejected by the administration."}
              </p>
            </div>
          </div>
        </section>

        {/* Assigned Faculty */}
        <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
              <UserRound size={20} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Assigned Faculty
              </h3>
              <p className="text-xs text-slate-400">
                Staff member handling your complaint
              </p>
            </div>
          </div>

          <div className="mt-5">
            {complaint.assignedTo?.name ? (
              <div className="flex items-center gap-3 rounded-xl bg-indigo-50 px-4 py-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-100 text-indigo-700">
                  <UserRound size={18} />
                </div>
                <p className="font-semibold text-indigo-900">
                  {complaint.assignedTo.name}
                </p>
              </div>
            ) : (
              <p className="text-sm text-slate-500">
                No faculty member has been assigned yet. The administration
                will assign someone shortly.
              </p>
            )}
          </div>
        </section>

        {/* Resolution Remarks - shown only while the complaint is resolved, so
            remarks left by an earlier resolution are hidden after a status revert. */}
        {complaint.status === "resolved" &&
          complaint.resolutionRemarks?.trim() ? (
          <section className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                <MessageSquare size={20} />
              </div>

              <div>
                <h3 className="font-bold text-emerald-900">
                  Resolution Remarks
                </h3>
                <p className="text-xs text-emerald-700">
                  Remarks provided by the assigned faculty
                </p>
              </div>
            </div>

            <div className="mt-5 rounded-xl bg-white p-4">
              <p className="whitespace-pre-wrap text-sm leading-7 text-slate-700">
                {complaint.resolutionRemarks}
              </p>
            </div>
          </section>
        ) : null}

        {/* Footer */}
        <div className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
          <ShieldCheck size={15} />
          CampusCare AI · Student Support System
        </div>
      </main>
    </div>
  );
}