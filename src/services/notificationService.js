
import api from "@/lib/api";

export const notificationService = {
  // Get logged-in user's notifications
  getNotifications: async () => {
    const response = await api.get("/notifications");
    return response.data;
  },

  // Mark a single notification as read
  markAsRead: async (id) => {
    const response = await api.patch(`/notifications/${id}/read`);
    return response.data;
  },

  // Mark all notifications as read
  markAllAsRead: async () => {
    const response = await api.patch("/notifications/mark-all-read");
    return response.data;
  },
};
