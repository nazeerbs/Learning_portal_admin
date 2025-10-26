"use client";

import { useState, useEffect } from "react";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://127.0.0.1:8000/api/v1";

export default function useAuth() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // Check auth status from localStorage on mount
  useEffect(() => {
    const checkAuthStatus = () => {
      try {
        const token = localStorage.getItem("auth_token");
        const userData = localStorage.getItem("user_data");

        if (token && userData) {
          setUser(JSON.parse(userData));
        }
      } catch (error) {
        console.error("Error checking auth status:", error);
        localStorage.removeItem("auth_token");
        localStorage.removeItem("user_data");
      } finally {
        setIsLoading(false);
      }
    };

    checkAuthStatus();
  }, []);

  /**
   * Sign up a new user
   */
  const signup = async (email, password, confirmPassword, firstName, lastName) => {
    try {
      const res = await fetch(`${API_BASE}/auth/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          password2: confirmPassword,
          first_name: firstName,
          last_name: lastName,
        }),
      });

      const data = await res.json();

      if (res.ok) {
        return { success: true, data };
      } else {
        return { success: false, error: data?.detail || data?.error || data };
      }
    } catch (error) {
      console.error("Signup error:", error);
      return { success: false, error: "Network error during signup." };
    }
  };

  /**
   * Login using backend API
   */
  const login = async (email, password) => {
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE}/auth/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (res.ok && data.token) {
        // Save token and user info
        localStorage.setItem("auth_token", data.token);
        localStorage.setItem("user_data", JSON.stringify(data.user || { email }));

        document.cookie = `auth=1; path=/; max-age=${7 * 24 * 60 * 60}; samesite=strict`;

        setUser(data.user || { email });
        return { success: true, data };
      } else {
        return { success: false, error: data?.detail || data?.error || "Invalid credentials" };
      }
    } catch (error) {
      console.error("Login error:", error);
      return { success: false, error: "Network error during login." };
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("user_data");

    document.cookie = "auth=; path=/; expires=Thu, 01 Jan 1970 00:00:01 GMT";

    setUser(null);
  };

  const isAuthenticated = () => {
    return !!(user && localStorage.getItem("auth_token"));
  };

  const getToken = () => {
    return localStorage.getItem("auth_token");
  };

  return {
    user,
    login,
    logout,
    signup,
    isAuthenticated,
    getToken,
    isLoading,
  };
}
 