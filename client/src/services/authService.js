import api from "./api.js";

export const checkAdminSession = async (config = {}) => {
  const response = await api.get("/admin/auth/me", config);
  return response.data;
};

export const loginAdmin = async (credentials) => {
  const response = await api.post("/admin/auth/login", credentials);
  return response.data;
};

export const logoutAdmin = async () => {
  await api.post("/admin/auth/logout");
};
