
// src/app/dashboard/page.jsx
"use client";
import dynamic from "next/dynamic";
import ProtectedRoute from "../components/ProtectedRoute";

// render your existing Dashboard component on this route
const Dashboard = dynamic(() => import("../components/Dashboard"), { ssr: false });

export default function DashboardPage() {
  return (
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  );
}
