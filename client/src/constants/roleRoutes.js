
export const ROLE_HOME = {
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  admin: "/admin/dashboard",
};

export const getDashboardByRole = (role) => ROLE_HOME[role] ?? "/";