/** @type {import('next').NextConfig} */

// Same-origin API proxy.
//
// The browser must only ever talk to this Next.js app. Requests to /api/* are
// proxied server-side to the Express API, so the authentication cookie is
// issued for the frontend domain instead of the API domain. That makes it a
// first-party cookie, which is what keeps the session alive in browsers that
// block third-party cookies (Safari ITP, Firefox ETP, Chrome third-party
// limits).
//
// Production requires these two variables together:
//   NEXT_PUBLIC_API_URL=/api
//   BACKEND_ORIGIN=https://your-service.onrender.com
const isProduction = process.env.NODE_ENV === "production";

// Accepts "https://host", "https://host/" and even "https://host/api" and
// normalises them all to "https://host", so appending /api below can never
// produce a duplicated /api/api path.
const normaliseOrigin = (value = "") =>
  value.trim().replace(/\/+$/, "").replace(/\/api$/i, "").replace(/\/+$/, "");

const backendOrigin = normaliseOrigin(process.env.BACKEND_ORIGIN);

const publicApiUrl = (process.env.NEXT_PUBLIC_API_URL || "").trim();

// An absolute URL here means the browser would call the API cross-site, which
// is exactly the bug that silently broke production authentication.
const browserWouldBypassProxy = /^https?:\/\//i.test(publicApiUrl);

if (isProduction) {
  if (!backendOrigin) {
    throw new Error(
      "BACKEND_ORIGIN must be configured in production (for example " +
        "https://your-service.onrender.com) so /api/* can be proxied to the API."
    );
  }

  if (browserWouldBypassProxy) {
    throw new Error(
      'NEXT_PUBLIC_API_URL must be "/api" in production. An absolute URL ' +
        "makes the browser call the API on another site, where the " +
        "authentication cookie is rejected, and it bypasses the /api proxy."
    );
  }
}

const nextConfig = {
  /* config options here */
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    if (!backendOrigin) {
      return [];
    }

    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
