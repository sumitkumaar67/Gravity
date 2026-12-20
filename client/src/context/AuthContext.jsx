import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import api from "../api/axios";
import { AuthContext } from "./authContext";

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function restoreSession() {
      const token = localStorage.getItem("token");

      if (!token) {
        setIsLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");
        setUser(response.data.user);
      } catch {
        localStorage.removeItem("token");
        queryClient.clear();
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    }

    restoreSession();
  }, [queryClient]);

  async function login(credentials) {
    const response = await api.post("/auth/login", credentials);

    queryClient.clear();
    localStorage.setItem("token", response.data.token);
    setUser(response.data.user);

    return response.data.user;
  }

  async function register(formData) {
    const response = await api.post("/auth/register", formData);
    return response.data;
  }

  function logout() {
    localStorage.removeItem("token");
    queryClient.clear();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}
