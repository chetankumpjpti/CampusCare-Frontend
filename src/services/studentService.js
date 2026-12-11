import api from "@/lib/api";

export const studentService = {
  // Get all students
  getAllStudents: async (params = {}) => {
    const response = await api.get("/students", {
      params,
    });

    return response.data;
  },

  // Create new student
createStudent: async (data) => {
  const response = await api.post("/students", data);
  return response.data;
},

  // Get single student details
  getStudentById: async (id) => {
    const response = await api.get(`/students/${id}`);
    return response.data;
  },

  // Update student details
  updateStudent: async (id, data) => {
    const response = await api.patch(`/students/${id}`, data);
    return response.data;
  },

    // Delete student (Soft Delete)
  deleteStudent: async (id) => {
    const response = await api.delete(`/students/${id}`);
    return response.data;
  },
};