
import axios from "axios";

// Browser-facing base URL. In production this must stay relative ("/api") so
// every call goes to this app's own origin and the /api/* rewrite in
// next.config.mjs proxies it to the API. A relative base URL keeps the auth
// cookie first-party, which is what the session depends on.
// Local development sets the absolute http://localhost:5000/api instead.
const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || "/api",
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

    // Anonymous auth mutations. No session exists yet, so /auth/csrf-token
    // (auth-gated) cannot be fetched; these endpoints are rate limited on the
    // server instead. Same rule the register form already relies on.
    const isPublicAuthRoute =
      config.url?.includes("/auth/login") ||
      config.url?.includes("/auth/register") ||
      config.url?.includes("/auth/forgot-password") ||
      config.url?.includes("/auth/reset-password");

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
  (error) => {
    const url = error?.config?.url || "";

    // A failed login (e.g. 403 EMAIL_NOT_VERIFIED) still rotates the session
    // identifier, so the cached token from the pre-login session is stale and
    // the next CSRF-protected mutation would be rejected. Clear it here too so
    // the next request fetches a token bound to the current cookies.
    if (
      url.includes("/auth/login") ||
      url.includes("/auth/logout")
    ) {
      csrfToken = null;
    }

    return Promise.reject(error);
  }
);

// 401/403 means the session or the role really is not valid, so the user has
// to sign in again. Network failures and 5xx responses must never sign the
// user out - they are surfaced to the page instead.
export const isAuthError = (error) => {
  const status = error?.response?.status;

  return status === 401 || status === 403;
};

export default api;
