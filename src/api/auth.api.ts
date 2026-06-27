import { apiClient, setTokens, clearTokens } from "./client";
import type { AuthResponse, LoginRequest, UserDto } from "../types/dto";

export async function login(payload: LoginRequest): Promise<AuthResponse> {
  const { data } = await apiClient.post<AuthResponse>("/auth/login", payload);
  setTokens(data.accessToken, data.refreshToken);
  return data;
}

export async function getCurrentUser(): Promise<UserDto> {
  const { data } = await apiClient.get<UserDto>("/auth/me");
  return data;
}

export async function logout(): Promise<void> {
  const refreshToken = localStorage.getItem("refreshToken");
  if (refreshToken) {
    try {
      await apiClient.post("/auth/revoke-token", { token: refreshToken });
    } catch {
      // ignore — clear local session regardless
    }
  }
  clearTokens();
}