export const idle = {
  status: "idle",
  error: null,
  message: null,
  success:false
};

export const initialAuthState = () => ({
  user: null,
  isAccountVerified: true,
  approvalStatus: "approved",
  // requests
  requests:{
    register: { ...idle }
  }
});
