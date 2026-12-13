import Swal from "sweetalert2";

// Single source of truth for the page every role is allowed to land on.
// Role guards use this so a signed-in user who opens another role's dashboard
// is sent to their own dashboard instead of the login page.
export const ROLE_DASHBOARDS = {
  student: "/dashboard",
  faculty: "/faculty/dashboard",
  hod: "/hod/dashboard",
  college_admin: "/admin",
  platform_super_admin: "/super-admin",
  auditor: "/auditor",
};

const ROLE_LABELS = {
  student: "students",
  faculty: "faculty members",
  hod: "HODs",
  college_admin: "college administrators",
  platform_super_admin: "Platform Super Admins",
  auditor: "auditors",
};

// Dashboard that belongs to a role. Unknown roles fall back to the login page.
export const getRoleDashboard = (role) => ROLE_DASHBOARDS[role] || "/";

// Shows the one access-denied dialog used by every role guard and then moves
// the user to the dashboard of the role they are actually signed in with.
// `requiredRole` only drives the message; the redirect target always comes
// from the signed-in user so nobody is bounced to the login page.
export const denyAccessAndRedirect = async (router, user, requiredRole) => {
  const label = ROLE_LABELS[requiredRole] || "authorised users";

  await Swal.fire({
    icon: "error",
    title: "Access Denied",
    text: `Only ${label} can access this page.`,
    confirmButtonColor: "#4f46e5",
  });

  router.replace(getRoleDashboard(user?.role));
};
