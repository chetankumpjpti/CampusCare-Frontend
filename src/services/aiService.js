
import api from "@/lib/api";

const validateChatId = (chatId) => {
  if (
    typeof chatId !== "string" ||
    !/^[0-9a-fA-F]{24}$/.test(chatId)
  ) {
    throw new Error("Invalid chat ID.");
  }
};

const handleApiError = (error) => {
  console.error(
    "CampusCare AI API Error:",
    error.response?.data?.message || error.message
  );

  throw error;
};

export const aiService = {
  // Send message to AI
  sendMessage: async (data) => {
    try {
      if (
        !data ||
        typeof data.prompt !== "string" ||
        !data.prompt.trim()
      ) {
        throw new Error("Please enter a valid message.");
      }

      if (data.prompt.trim().length > 2000) {
        throw new Error("Message cannot exceed 2000 characters.");
      }

      const payload = {
        prompt: data.prompt.trim(),
      };

      if (data.chatId) {
        validateChatId(data.chatId);
        payload.chatId = data.chatId;
      }

      const response = await api.post("/ai/chat", payload);

      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // Get all chat history
  getMyChats: async () => {
    try {
      const response = await api.get("/ai/chats");
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // Get single chat
  getChatById: async (chatId) => {
    try {
      validateChatId(chatId);

      const response = await api.get(`/ai/chats/${chatId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },

  // Delete chat
  deleteChat: async (chatId) => {
    try {
      validateChatId(chatId);

      const response = await api.delete(`/ai/chats/${chatId}`);
      return response.data;
    } catch (error) {
      handleApiError(error);
    }
  },
};
