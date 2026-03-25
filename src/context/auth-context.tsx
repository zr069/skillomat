"use client";

import { createContext, useContext, useState, useEffect, useCallback, ReactNode } from "react";
import { api, ApiError } from "@/lib/api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface User {
  id: string;
  email: string;
  username: string;
  email_verified: boolean;
  image?: string;
  balance: number;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  needsUsername: boolean;
  setNeedsUsername: (v: boolean) => void;
  setUsername: (username: string) => Promise<void>;
  login: (email: string, password: string) => Promise<LoginResult>;
  register: (email: string, username: string, password: string) => Promise<void>;
  verifyEmail: (email: string, code: string) => Promise<void>;
  resendOTP: (email: string) => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  resetPassword: (email: string, code: string, newPassword: string) => Promise<void>;
  logout: () => Promise<void>;
  googleAuthUrl: string;
}

interface LoginResult {
  success: boolean;
  emailVerificationRequired?: boolean;
  email?: string;
}

interface AuthResponse {
  access_token: string;
  refresh_token: string;
  user: User;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const TOKEN_KEY = "skillomat_access_token";
const REFRESH_KEY = "skillomat_refresh_token";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [needsUsername, setNeedsUsername] = useState(false);

  const googleAuthUrl = `${API_URL}/api/auth/google`;

  const saveTokens = (accessToken: string, refreshToken: string) => {
    localStorage.setItem(TOKEN_KEY, accessToken);
    localStorage.setItem(REFRESH_KEY, refreshToken);
  };

  const clearTokens = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(REFRESH_KEY);
  };

  const getAccessToken = () => localStorage.getItem(TOKEN_KEY);
  const getRefreshToken = () => localStorage.getItem(REFRESH_KEY);

  const refreshAccessToken = useCallback(async (): Promise<string | null> => {
    const refreshToken = getRefreshToken();
    if (!refreshToken) return null;

    try {
      const data = await api<AuthResponse>("/api/auth/refresh", {
        method: "POST",
        body: { refresh_token: refreshToken },
      });
      saveTokens(data.access_token, data.refresh_token);
      setUser(data.user);
      return data.access_token;
    } catch {
      clearTokens();
      setUser(null);
      return null;
    }
  }, []);

  // Handle Google OAuth callback params and normal init
  useEffect(() => {
    const init = async () => {
      // Check for Google OAuth callback
      const params = new URLSearchParams(window.location.search);
      const googleAuth = params.get("google_auth");

      if (googleAuth === "success") {
        const accessToken = params.get("access_token");
        const refreshToken = params.get("refresh_token");
        const needsUsernameParam = params.get("needs_username");

        // Clean URL immediately
        window.history.replaceState({}, "", window.location.pathname);

        if (accessToken && refreshToken) {
          saveTokens(accessToken, refreshToken);

          if (needsUsernameParam === "true") {
            setNeedsUsername(true);
          }

          try {
            const userData = await api<User>("/api/auth/me", { token: accessToken });
            setUser(userData);
          } catch {
            clearTokens();
            setUser(null);
          }
        }

        setLoading(false);
        return;
      }

      if (googleAuth === "error") {
        const message = params.get("message") || "Google authentication failed";
        console.error("Google auth error:", message);
        // Clean URL
        window.history.replaceState({}, "", window.location.pathname);
        setLoading(false);
        return;
      }

      // Normal init: load user from stored token
      const token = getAccessToken();
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const userData = await api<User>("/api/auth/me", { token });
        setUser(userData);
      } catch (err) {
        if (err instanceof ApiError && err.status === 401) {
          // Try refresh
          const newToken = await refreshAccessToken();
          if (newToken) {
            try {
              const userData = await api<User>("/api/auth/me", { token: newToken });
              setUser(userData);
            } catch {
              clearTokens();
              setUser(null);
            }
          }
        }
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [refreshAccessToken]);

  // Re-fetch user when wallet is updated (to sync balance in header)
  useEffect(() => {
    const handleWalletUpdate = async () => {
      const token = getAccessToken();
      if (!token) return;
      try {
        const userData = await api<User>("/api/auth/me", { token });
        setUser(userData);
      } catch {
        // ignore
      }
    };
    window.addEventListener("wallet-updated", handleWalletUpdate);
    return () => window.removeEventListener("wallet-updated", handleWalletUpdate);
  }, []);

  const login = async (email: string, password: string): Promise<LoginResult> => {
    try {
      const data = await api<AuthResponse>("/api/auth/login", {
        method: "POST",
        body: { email, password },
      });
      saveTokens(data.access_token, data.refresh_token);
      setUser(data.user);
      return { success: true };
    } catch (err) {
      if (err instanceof ApiError && err.status === 403) {
        // Email not verified
        return { success: false, emailVerificationRequired: true, email };
      }
      throw err;
    }
  };

  const register = async (email: string, username: string, password: string) => {
    await api("/api/auth/register", {
      method: "POST",
      body: { email, username, password },
    });
  };

  const verifyEmail = async (email: string, code: string) => {
    const data = await api<AuthResponse>("/api/auth/verify-email", {
      method: "POST",
      body: { email, code },
    });
    saveTokens(data.access_token, data.refresh_token);
    setUser(data.user);
  };

  const resendOTP = async (email: string) => {
    await api("/api/auth/resend-otp", {
      method: "POST",
      body: { email },
    });
  };

  const forgotPassword = async (email: string) => {
    await api("/api/auth/forgot-password", {
      method: "POST",
      body: { email },
    });
  };

  const resetPassword = async (email: string, code: string, newPassword: string) => {
    await api("/api/auth/reset-password", {
      method: "POST",
      body: { email, code, new_password: newPassword },
    });
  };

  const setUsername = async (username: string) => {
    const token = getAccessToken();
    if (!token) throw new Error("Not authenticated");
    const userData = await api<User>("/api/auth/set-username", {
      method: "POST",
      body: { username },
      token,
    });
    setUser(userData);
    setNeedsUsername(false);
  };

  const logout = async () => {
    const token = getAccessToken();
    try {
      if (token) {
        await api("/api/auth/logout", { method: "POST", token });
      }
    } catch {
      // Ignore logout errors
    } finally {
      clearTokens();
      setUser(null);
      setNeedsUsername(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, needsUsername, setNeedsUsername, setUsername, login, register, verifyEmail, resendOTP, forgotPassword, resetPassword, logout, googleAuthUrl }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
