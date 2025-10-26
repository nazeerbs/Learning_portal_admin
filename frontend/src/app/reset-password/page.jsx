import React, { useState, useEffect } from "react";
import { useSearchParams, Link } from "react-router-dom"; // useSearchParams to get the token
import useAuth from "../../hooks/useAuth"; // Make sure this path is correct

const ResetPasswordForm = () => {
  const { resetPassword } = useAuth();
  const [searchParams] = useSearchParams();
  
  const [token, setToken] = useState(null);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // Get the token from the URL when the component loads
  useEffect(() => {
    const urlToken = searchParams.get("token");
    if (urlToken) {
      setToken(urlToken);
    } else {
      setError("No reset token found. Please request a new reset link.");
    }
  }, [searchParams]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsLoading(true);

    if (!token) {
      setError("Invalid or missing reset token.");
      setIsLoading(false);
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match!");
      setIsLoading(false);
      return;
    }
    // You should add password complexity validation here too!

    const result = await resetPassword(token, password);
    
    if (result.success) {
      setMessage(result.message + " You can now log in with your new password.");
    } else {
      setError(result.error);
    }

    setIsLoading(false);
  };

  return (
    <div className="flex items-center justify-center min-h-screen">
      <form onSubmit={handleSubmit} className="w-full max-w-md p-8 bg-white shadow-lg rounded-2xl">
        <h2 className="text-3xl font-bold text-center text-blue-600 mb-4">
          Reset Password 🔒
        </h2>
        
        {error && <p className="text-red-500 text-center mb-4">{error}</p>}
        {message && <p className="text-green-500 text-center mb-4">{message}</p>}

        <div className="mb-4">
          <label className="block text-gray-700 mb-2">New Password</label>
          <input
            type="password"
            placeholder="Enter new password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full px-4 py-2 border rounded-lg"
            disabled={isLoading || !!message} // Disable after success
          />
        </div>

        <div className="mb-6">
          <label className="block text-gray-700 mb-2">Confirm Password</label>
          <input
            type="password"
            placeholder="Confirm new password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            required
            className="w-full px-4 py-2 border rounded-lg"
            disabled={isLoading || !!message}
          />
        </div>

        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-lg"
          disabled={isLoading || !!message}
        >
          {isLoading ? "Resetting..." : "Reset Password"}
        </button>

        <div className="mt-6 text-center">
          <Link herf="/login" className="text-blue-500 hover:underline">
            Back to Login
          </Link>
        </div>
      </form>
    </div>
  );
};

export default ResetPasswordForm; 