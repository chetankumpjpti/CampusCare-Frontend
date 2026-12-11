
import axios from "axios";

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  withCredentials: true,
});

// Store CSRF token in memory
let csrfToken = null;
let csrfTokenPromise = null;

// Get CSRF Token
const getCsrfToken = async () => {
  if (csrfToken) {
    return csrfToken;
  }

  if (!csrfTokenPromise) {
    csrfTokenPromise = api
      .get("/auth/csrf-token")
      .then((response) => {
        csrfToken = response.data.csrfToken;
        return csrfToken;
      })
      .finally(() => {
        csrfTokenPromise = null;
      });
  }

  return csrfTokenPromise;
};

// Request Interceptor
api.interceptors.request.use(
  async (config) => {
    const method = config.method?.toLowerCase();

    const requiresCsrf = [
      "post",
      "put",
      "patch",
      "delete",
    ].includes(method);

    const isPublicAuthRoute =
      config.url?.includes("/auth/login") ||
      config.url?.includes("/auth/register");

    if (requiresCsrf && !isPublicAuthRoute) {
      const token = await getCsrfToken();

      config.headers["x-csrf-token"] = token;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
api.interceptors.response.use(
  (response) => {
    const url = response.config.url || "";

    if (
      url.includes("/auth/login") ||
      url.includes("/auth/logout")
    ) {
      csrfToken = null;
    }

    return response;
  },
  (error) => Promise.reject(error)
);

export default api;
