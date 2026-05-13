import api from "./axiosInstance";
import type { LoginRequest, RegisterRequest, TokenResponse } from "../types";

export const authService = {
  register: async (userData: RegisterRequest): Promise<any> => {
    const response = await api.post("/api/auth/register", userData);
    return response.data;
  },

  login: async (credentials: LoginRequest): Promise<TokenResponse> => {
    const response = await api.post<TokenResponse>("/api/auth/login", credentials);
    if (response.data.accessToken) {
      localStorage.setItem("token", response.data.accessToken);
      localStorage.setItem("userRole", response.data.role);
    }
    return response.data;
  },

  logout: () => {
    sessionStorage.clear(); // Clears everything when the tab closes
    window.location.href = "/login";
  },
};