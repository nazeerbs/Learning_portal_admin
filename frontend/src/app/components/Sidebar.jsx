"use client";

import React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";

// Helper: merge base style with overrides
const merge = (base, extra = {}) => ({ ...base, ...extra });

export default function Sidebar() {
  const pathname = usePathname();
  const sidebarWidth = 260;

  const navStyles = {
    position: "fixed",
    top: 0,
    left: 0,
    width: `${sidebarWidth}px`,
    background: "var(--sidebar-bg)",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "flex-start",
    padding: 0,
    boxShadow: "2px 0 12px rgba(0,0,0,0.5)",
    fontFamily: "Arial, sans-serif",
    border: "1px solid var(--border)",
  };

  const logoContainer = {
    width: "100%",
    height: "100px",
    background: "var(--sidebar-bg)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    overflow: "hidden",
    padding: 0,
  };

  const headingStyle = {
    width: "100%",
    textAlign: "left",
    color: "var(--foreground)",
    fontSize: "18px",
    fontWeight: "bold",
    marginTop: "30px",
    marginBottom: "10px",
    textTransform: "uppercase",
    letterSpacing: "1px",
    paddingLeft: "20px",
  };

  const listStyles = {
    listStyle: "none",
    padding: 0,
    marginTop: "10px",
    width: "100%",
  };

  const itemStyles = {
    display: "flex",
    alignItems: "center",
    padding: "10px 25px",
    borderRadius: "8px",
    color: "var(--foreground)",
    fontSize: "20px",
    fontWeight: "500",
    textDecoration: "none",
    transition: "all 0.3s ease",
    cursor: "pointer",
  };

  const activeStyles = {
    background: "var(--primary)",
    color: "#ffffff", // ✅ Contrasting font color
    fontWeight: "600",
    transform: "scale(1.05)",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
  };

  const navItems = [
    { label: "Dashboard", href: "/", icon: "🏠" },
    { label: "Courses", href: "/courses", icon: "📚" },
    { label: "Assignments", href: "/assignments", icon: "📝" },
    { label: "Mentor Chat", href: "/mentor", icon: "🧑‍🏫" },
    { label: "Certifications", href: "/Certifications", icon: "📝" },
    { label: "Leaderboard", href: "/leaderboard", icon: "🏆" },
    { label: "Analytics", href: "/Analytics", icon: "📊" },
  ];

  return (
    <nav style={navStyles}>
      {/* Logo */}
      <Link href="/" style={{ width: "100%" }}>
        <div style={logoContainer}>
          <Image
            src="/logo.svg"
            alt="Logo"
            width={sidebarWidth * 1}
            height={40}
            style={{ objectFit: "contain" }}
            priority
          />
        </div>
      </Link>

      {/* Navigation Heading */}
      <div style={headingStyle}>Navigation</div>

      {/* Navigation Links */}
      <ul style={listStyles}>
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                style={merge(itemStyles, isActive ? activeStyles : {})}
              >
                <span style={{ marginRight: "10px" }}>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
