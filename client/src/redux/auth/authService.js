import api from "@/utils/api";

const authService = {
  register: (data) => api.post("/auth/register", data).then((r) => r.data),
  login: (data) => api.post("/auth/login", data).then((r) => r.data),
  logout: () => api.post("/auth/logout").then((r) => r.data),
  getMe: () => api.get("/auth/me").then((r) => r.data),

  sendVerifyOtp: () => api.post("/auth/send-verify-otp").then((r) => r.data),
  verifyEmail: (data) => api.post("/auth/verify-email", data).then((r) => r.data),

  sendResetOtp: (data) => api.post("/auth/send-reset-otp", data).then((r) => r.data),
  resetPassword: (data) => api.post("/auth/reset-password", data).then((r) => r.data),
};
export default authService;


