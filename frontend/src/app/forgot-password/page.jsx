"use client";

import React, { useState } from "react";
import Link from "next/link";
import useAuth from "../../hooks/useAuth";

export default function ForgotPasswordPage() {
  const { forgotPassword } = useAuth();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    if (!email) {
      setError("Email address is required.");
      setIsLoading(false);
      return;
    }

    try {
      const result = await forgotPassword(email);

      if (result.success) {
        setMessage(result.message || "Password reset link sent successfully!");
        setEmail("");
      } else {
        setError(result.error || "Failed to send reset link. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setError("An unexpected error occurred. Please try again later.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-blue-100 to-blue-200 p-6">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 flex flex-col gap-4"
      >
        <h2 className="text-center text-3xl font-bold text-blue-600">
          Forgot Password 🔑
        </h2>

        <p className="text-center text-gray-600 text-sm">
          Enter your registered email address and we’ll send you a reset link.
        </p>

        {/* Feedback Messages */}
        {error && <p className="text-red-500 text-center">{error}</p>}
        {message && <p className="text-green-600 text-center">{message}</p>}

        {/* Email Input */}
        <div className="flex flex-col gap-2">
          <label className="text-black text-sm font-medium">Email Address</label>
          <input
          type="email"
          placeholder="Enter your email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          disabled={isLoading}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg text-black placeholder:text-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
          />
        </div>

      {/* Submit Button */}
        <button
          type="submit"
          disabled={isLoading}
          className={`w-full py-3 rounded-lg font-semibold text-white transition duration-300 ${
            isLoading ? "bg-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700"
          }`}
        >
          {isLoading ? "Sending..." : "Send Reset Link"}
        </button>

        {/* Back to Login */}
        <p className="text-center text-gray-600 text-sm mt-2">
          Back to{" "}
          <Link href="/login" className="text-[#2563eb] font-semibold hover:underline">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
