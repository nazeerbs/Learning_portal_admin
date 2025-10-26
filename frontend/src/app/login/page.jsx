"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useAuth from "../../hooks/useAuth";
import { FcGoogle } from "react-icons/fc";
import { FaFacebookF, FaGithub, FaEye, FaEyeSlash } from "react-icons/fa";

const API_BASE =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_BASE) ||
  process.env.NEXT_PUBLIC_API_BASE ||
  'http://127.0.0.1:8000/api/v1/auth/token';

export default function LoginPage() {
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!authLoading && isAuthenticated()) {
      router.replace("/dashboard");
    }
  }, [isAuthenticated, authLoading, router]);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    if (!email || !password) {
      setError("Please enter both email and password");
      setIsLoading(false);
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("Please enter a valid email address");
      setIsLoading(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        router.push("/dashboard");
      } else {
        setError(result.error || "Login failed");
      }
    } catch (err) {
      console.error("Login error:", err);
      setError("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex justify-center items-center bg-gray-900 text-gray-400 text-lg">
        Loading...
      </div>
    );
  }

  if (isAuthenticated()) return null;

  return (
    <div className="min-h-screen min-w-screen  flex justify-center items-center bg-gray-900 font-sans px-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-lg bg-gray-800 p-8 md:p-12 rounded-2xl shadow-xl text-center space-y-6"
      >
        {/* Header */}
        <div className="space-y-1">
          <h2 className="text-4xl md:text-5xl font-bold text-blue-500">Genai99</h2>
          <h4 className="text-xl md:text-2xl font-semibold text-blue-400">Welcome Back!</h4>
          <p className="text-gray-300 text-sm md:text-lg">Login to your account</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="text-red-500 text-sm min-h-[1.2em]">{error}</div>
        )}

        {/* Email Input */}
        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={isLoading}
          required
          className="w-full px-5 py-3 md:py-4 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-100 text-sm md:text-lg transition"
        />

        {/* Password Input */}
        <div className="relative">
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={isLoading}
            required
            className="w-full px-5 py-3 md:py-4 rounded-lg bg-gray-700 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-500 placeholder-gray-400 text-gray-100 text-sm md:text-lg transition"
          />
          <span
            className="absolute right-4 top-1/2 -translate-y-1/2 cursor-pointer text-gray-400 hover:text-gray-200 text-lg md:text-xl"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <FaEyeSlash /> : <FaEye />}
          </span>
        </div>

        {/* Remember & Forgot Password */}
        <div className="flex justify-between items-center text-gray-300 text-sm md:text-base">
          <label className="flex items-center gap-1">
            <input type="checkbox" className="accent-blue-500" />
            Remember me
          </label>
          <Link href="/forgot-password" className="text-blue-400 hover:underline">
            Forgot Password?
          </Link>
        </div>

        {/* Login Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-3 md:py-4 rounded-lg font-semibold text-white text-lg md:text-xl transition ${
            isLoading ? "bg-gray-500 cursor-not-allowed" : "bg-blue-500 hover:bg-blue-600"
          }`}
        >
          {isLoading ? "Logging in..." : "Login"}
        </button>

        {/* Alternative Login Options */}
        <div className="flex items-center justify-center gap-6 text-gray-400 text-2xl md:text-3xl">
          <FcGoogle className="cursor-pointer hover:scale-110 transition" />
          <FaFacebookF className="cursor-pointer hover:scale-110 transition" />
          <FaGithub className="cursor-pointer hover:scale-110 transition" />
        </div>

        {/* Sign Up Link */}
        <p className="text-gray-300 text-sm md:text-base">
          Don’t have an account?{" "}
          <Link href="/signup" className="text-blue-400 font-semibold hover:underline">
            Sign Up
          </Link>
        </p>
      </form>
    </div>
  );
}
