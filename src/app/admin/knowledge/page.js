
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Swal from "sweetalert2";
import {
  FileText,
  Upload,
  Trash2,
  RefreshCw,
  BookOpen,
  File,
  Clock,
  CheckCircle2,
  AlertCircle,
  Search,
} from "lucide-react";
import api from "@/lib/api";
import { denyAccessAndRedirect } from "@/lib/roleRoutes";

export default function KnowledgePage() {
  const router = useRouter();

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [title, setTitle] = useState("");
  const [file, setFile] = useState(null);
  const [search, setSearch] = useState("");
  const [isAdminVerified, setIsAdminVerified] = useState(false);

  const fetchDocuments = useCallback(async () => {
    try {
      setLoading(true);

      const response = await api.get("/ai/knowledge");

      setDocuments(response.data?.data || []);
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to fetch knowledge documents.",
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

    Promise.resolve().then(fetchDocuments);
  }, [isAdminVerified, fetchDocuments]);

  const handleUpload = async (e) => {
    e.preventDefault();

    if (!title.trim()) {
      Swal.fire("Required", "Please enter document title.", "warning");
      return;
    }

    if (!file) {
      Swal.fire("Required", "Please select a PDF or DOCX file.", "warning");
      return;
    }

    const allowedExtensions = [".pdf", ".docx"];
    const extension = file.name
      .substring(file.name.lastIndexOf("."))
      .toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      Swal.fire("Invalid File", "Only PDF and DOCX files are allowed.", "error");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      Swal.fire("File Too Large", "Maximum file size is 10 MB.", "warning");
      return;
    }

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("document", file);

      await api.post("/ai/knowledge", formData);

      await Swal.fire({
        title: "Uploaded Successfully!",
        text: "Document has been processed and added to AI knowledge.",
        icon: "success",
      });

      setTitle("");
      setFile(null);

      const input = document.getElementById("knowledge-document");
      if (input) input.value = "";

      await fetchDocuments();
    } catch (error) {
      Swal.fire(
        "Upload Failed",
        error.response?.data?.message ||
          "Unable to upload document.",
        "error"
      );
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId, documentTitle) => {
    const result = await Swal.fire({
      title: "Delete Document?",
      text: `Are you sure you want to delete "${documentTitle}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      confirmButtonColor: "#dc2626",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/ai/knowledge/${documentId}`);

      await Swal.fire(
        "Deleted!",
        "Knowledge document deleted successfully.",
        "success"
      );

      await fetchDocuments();
    } catch (error) {
      Swal.fire(
        "Error",
        error.response?.data?.message ||
          "Unable to delete document.",
        "error"
      );
    }
  };

  const filteredDocuments = documents.filter((doc) => {
    const query = search.toLowerCase();

    return (
      doc.title?.toLowerCase().includes(query) ||
      doc.originalName?.toLowerCase().includes(query)
    );
  });

  const activeCount = documents.filter(
    (doc) => doc.status === "active"
  ).length;

  const processingCount = documents.filter(
    (doc) => doc.status === "processing"
  ).length;

  const failedCount = documents.filter(
    (doc) => doc.status === "failed"
  ).length;

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusStyle = (status) => {
    if (status === "active") {
      return "bg-green-100 text-green-700";
    }

    if (status === "processing") {
      return "bg-yellow-100 text-yellow-700";
    }

    return "bg-red-100 text-red-700";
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
    <div className="space-y-7">
      {/* Page Heading */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold text-blue-600">
            AI KNOWLEDGE MANAGEMENT
          </p>

          <h1 className="mt-1 text-2xl font-bold text-slate-800 sm:text-3xl">
            Knowledge Documents
          </h1>

          <p className="mt-2 text-sm text-slate-500">
            Upload college documents to help CampusCare AI answer
            college-specific questions.
          </p>
        </div>

        <button
          onClick={fetchDocuments}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Active Documents</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {activeCount}
              </h2>
            </div>

            <div className="rounded-xl bg-green-50 p-3 text-green-600">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Processing</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {processingCount}
              </h2>
            </div>

            <div className="rounded-xl bg-yellow-50 p-3 text-yellow-600">
              <Clock size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Failed Documents</p>
              <h2 className="mt-2 text-3xl font-bold text-slate-800">
                {failedCount}
              </h2>
            </div>

            <div className="rounded-xl bg-red-50 p-3 text-red-600">
              <AlertCircle size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Upload Form */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Upload size={22} />
            </div>

            <div>
              <h2 className="font-bold text-slate-800">
                Upload New Document
              </h2>
              <p className="text-sm text-slate-500">
                Supported formats: PDF and DOCX (Maximum 10 MB)
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleUpload} className="space-y-5 p-6">
          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Document Title
            </label>

            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. College Academic Rules"
              maxLength={150}
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-semibold text-slate-700">
              Select Document
            </label>

            <input
              id="knowledge-document"
              type="file"
              accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm file:mr-4 file:rounded-lg file:border-0 file:bg-blue-600 file:px-4 file:py-2 file:font-semibold file:text-white hover:file:bg-blue-700"
            />

            {file && (
              <p className="mt-2 text-sm text-green-700">
                Selected: {file.name}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <Upload size={18} />
            {uploading ? "Uploading & Processing..." : "Upload Document"}
          </button>
        </form>
      </div>

      {/* Document List */}
      <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-bold text-slate-800">
              Uploaded Documents
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage documents used by CampusCare AI.
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              size={17}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search documents..."
              className="w-full rounded-xl border border-slate-200 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16">
            <RefreshCw className="animate-spin text-blue-600" size={28} />
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
              <BookOpen size={30} />
            </div>

            <h3 className="font-semibold text-slate-700">
              No documents found
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Upload a PDF or DOCX document to get started.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-6 py-4">Document</th>
                  <th className="px-6 py-4">File Type</th>
                  <th className="px-6 py-4">Chunks</th>
                  <th className="px-6 py-4">Uploaded By</th>
                  <th className="px-6 py-4">Date</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Action</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {filteredDocuments.map((doc) => (
                  <tr key={doc._id} className="hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                          <FileText size={20} />
                        </div>

                        <div>
                          <p className="font-semibold text-slate-800">
                            {doc.title}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            {doc.originalName}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {doc.mimeType === "application/pdf" ? "PDF" : "DOCX"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {doc.chunks?.length || 0}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {doc.uploadedBy?.name || "N/A"}
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {formatDate(doc.createdAt)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(doc.status)}`}
                      >
                        {doc.status}
                      </span>
                    </td>

                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() =>
                          handleDelete(doc._id, doc.title)
                        }
                        className="rounded-lg p-2 text-red-500 transition hover:bg-red-50"
                        title="Delete document"
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
