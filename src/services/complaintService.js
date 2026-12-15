
import api from "@/lib/api";

export const complaintService = {
  // Student APIs
  createComplaint: async (data, idempotencyKey = null) => {
    const headers = {};
    if (idempotencyKey) {
      headers["x-idempotency-key"] = idempotencyKey;
    }
    const response = await api.post("/complaints", data, { headers });
    return response.data;
  },

  getMyComplaints: async (params = {}) => {
    const response = await api.get("/complaints/my", { params });
    return response.data;
  },

  getComplaintById: async (id) => {
    const response = await api.get(`/complaints/${id}`);
    return response.data;
  },

  // College Admin APIs
  getAllComplaints: async (params = {}) => {
    const response = await api.get("/complaints/admin", { params });
    return response.data;
  },

  getComplaintStats: async () => {
    const response = await api.get("/complaints/admin/stats");
    return response.data;
  },

  getAdminComplaintById: async (id) => {
    const response = await api.get(`/complaints/admin/${id}`);
    return response.data;
  },

  updateComplaintStatus: async (id, data) => {
    const response = await api.patch(
      `/complaints/admin/${id}/status`,
      data
    );
    return response.data;
  },

  updateComplaintPriority: async (id, data) => {
    const response = await api.patch(
      `/complaints/admin/${id}/priority`,
      data
    );
    return response.data;
  },

  assignComplaint: async (id, data) => {
    const response = await api.post(
      `/complaints/admin/${id}/assign`,
      data
    );
    return response.data;
  },
};
