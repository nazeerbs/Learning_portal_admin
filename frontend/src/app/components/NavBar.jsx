"use client";

import React, { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { FiBell, FiSearch } from "react-icons/fi";
import useAuth from "../../hooks/useAuth";

export default function Navbar({
  userName = "User",
  systemAlerts = 0,
  sidebarWidth = 260,
}) {
  const [query, setQuery] = useState("");
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
  const { logout, user } = useAuth();

  // Show navbar only on dashboard pages
  const showNavbar = pathname?.startsWith("/dashboard");
  if (!showNavbar) return null;

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) {
      router.push(`/courses?search=${query}`);
      setQuery("");
    }
  };

  const handleProfileSettings = () => {
    router.push("/profile-settings");
    setShowProfileMenu(false);
  };

  const handleLogout = () => {
    logout(); // Clear authentication data
    router.push("/login"); // Navigate to login page
    setShowProfileMenu(false);
  };

  return (
    <nav
      style={{
        position: "fixed",
        top: 0,
        left: sidebarWidth,
        width: `calc(100% - ${sidebarWidth}px)`,
        height: "70px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        padding: "0 24px",
        backgroundColor: "var(--navbar-bg)",
        zIndex: 100,
        boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
        border: "1px solid var(--border)",
      }}
    >
      {/* Center: Search Bar */}
      <form
        onSubmit={handleSearch}
        style={{ flex: 1, margin: "0 24px", position: "relative" }}
      >
        <input
          type="text"
          placeholder="Search courses..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          style={{
            width: "100%",
            padding: "8px 40px 8px 16px",
            borderRadius: "20px",
            border: "1px solid var(--border)",
            backgroundColor: "var(--input-bg)",
            color: "var(--foreground)",
          }}
        />
        <button
          type="submit"
          style={{
            position: "absolute",
            right: 10,
            top: "50%",
            transform: "translateY(-50%)",
            background: "none",
            border: "none",
            color: "var(--foreground)",
            fontSize: "18px",
            cursor: "pointer",
          }}
        >
          <FiSearch />
        </button>
      </form>

      {/* Right: Alerts + Greeting + Profile Avatar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: "16px",
          position: "relative",
        }}
      >
        {/* Alert Bell */}
        <div style={{ position: "relative", cursor: "pointer" }}>
          <FiBell size={22} color="yellow" />
          {systemAlerts > 0 && (
            <span
              style={{
                position: "absolute",
                top: -5,
                right: -8,
                backgroundColor: "red",
                color: "white",
                borderRadius: "50%",
                fontSize: "10px",
                fontWeight: "bold",
                padding: "2px 5px",
              }}
            >
              {systemAlerts}
            </span>
          )}
        </div>

        {/* Greeting */}
        <span style={{ color: "var(--foreground)", fontSize: "18px", fontWeight: "500" }}>
          Hi, {userName}
        </span>

        {/* Profile Avatar */}
        <div
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          style={{
            width: 36,
            height: 36,
            borderRadius: "50%",
            backgroundColor: "var(--primary)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#fff",
            cursor: "pointer",
            fontWeight: "bold",
            userSelect: "none",
          }}
        >
          {userName[0]?.toUpperCase()}
        </div>

        {/* Profile Dropdown */}
        {showProfileMenu && (
          <div
            style={{
              position: "absolute",
              top: 70,
              right: 0,
              background: "var(--panel)",
              borderRadius: "8px",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
              overflow: "hidden",
              zIndex: 200,
            }}
          >
            <button
              onClick={handleProfileSettings} // Navigate to profile settings page
              style={{
                width: "160px",
                textAlign: "left",
                background: "transparent",
                border: "none",
                color: "var(--foreground)",
                padding: "10px 16px",
                cursor: "pointer",
              }}
            >
              Profile Settings
            </button>
            <button
              onClick={handleLogout}
              style={{
                width: "160px",
                textAlign: "left",
                background: "transparent",
                border: "none",
                color: "var(--foreground)",
                padding: "10px 16px",
                cursor: "pointer",
              }}
            >
              Logout
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
