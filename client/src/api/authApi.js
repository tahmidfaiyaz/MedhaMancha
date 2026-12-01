import api from "./axios";

export const loginUser = async data => (await api.post("/api/v1/auth/login", data)).data.data;
export const registerUser = async data => (await api.post("/api/v1/auth/register", data)).data.data;
export const getCurrentUser = async signal => (await api.get("/api/v1/auth/me", { signal })).data.data;
export const logoutUser = async () => { await api.post("/api/v1/auth/logout"); };
export const updateMyProfile = async data => (await api.patch("/api/v1/users/me", data)).data.data;
