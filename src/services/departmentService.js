import api from "@/lib/api";

export const departmentService = {
  getAllDepartments: async () => {
    const response = await api.get("/departments");
    return response.data;
  },
};