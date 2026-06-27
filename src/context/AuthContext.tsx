import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { UserDto, LoginRequest } from "../types/dto";
import * as authApi from "../api/auth.api";
import { AuthContext } from "./auth-context";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(
    () => !!localStorage.getItem("accessToken")
  );

  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (!token) return;

    let cancelled = false;

    authApi
      .getCurrentUser()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch(() => {
        if (!cancelled) setUser(null);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function login(payload: LoginRequest) {
    await authApi.login(payload);
    const me = await authApi.getCurrentUser();
    if (me.role !== "Admin") {
      await authApi.logout();
      throw new Error("This account does not have admin access.");
    }
    setUser(me);
  }

  async function logout() {
    await authApi.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, isAuthenticated: !!user, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}