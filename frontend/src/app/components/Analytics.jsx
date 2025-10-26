"use client";

import React, { useState, useEffect, useRef } from "react";
import Papa from "papaparse";
import { saveAs } from "file-saver";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from "recharts";

const MINIMAL_FALLBACK = {
  summary: { totalLearners: 0, activeThisWeek: 0, avgCompletionPct: 0 },
  courses: [],
  heatmap: [],
};

export default function AnalyticsDashboard() {
  const reportRef = useRef(null);
  const [data, setData] = useState(MINIMAL_FALLBACK);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("");

  useEffect(() => {
    const fetchAndSetData = async () => {
      setLoading(true);
      setError("");
      let fetchedData = null;
      let isSuccess = false;

      const base = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";
      let attemptedTarget = "";

      try {
        const target = `${base.replace(/\/$/, "")}/api/analytics`;
        attemptedTarget = target;
        console.info("[analytics] fetching", target);

        const apiRes = await fetch(target);
        if (apiRes.ok) {
          fetchedData = await apiRes.json();
          isSuccess = true;
        } else {
          const txt = await apiRes.text().catch(() => "<unable to read body>");
          console.warn("[analytics] api responded with", apiRes.status, txt);
        }
      } catch (err) {
        console.warn("[analytics] api fetch failed", err);
      }

      if (!isSuccess) {
        try {
          const dummyRes = await fetch("/dummy/analytics_data.json");
          if (dummyRes.ok) {
            fetchedData = await dummyRes.json();
            isSuccess = true;
          }
        } catch (err) {
          console.warn("analytics: dummy fetch failed", err);
        }
      }

      if (isSuccess && fetchedData) {
        setData(fetchedData);
      } else {
        setData(MINIMAL_FALLBACK);
        setError(
          `Unable to load analytics from ${
            attemptedTarget || "/api/analytics"
          }. Showing fallback data.`
        );
      }
      setLoading(false);
    };

    fetchAndSetData();
  }, []);

  const courses = data?.courses ?? [];

  useEffect(() => {
    if (courses.length > 0 && selectedCourse === "") {
      setSelectedCourse(courses[0].id);
    }
  }, [courses, selectedCourse]);

  const selected = courses.find((c) => c.id === selectedCourse) || courses[0] || {};

  // --- Export CSV ---
  const exportCSV = () => {
    if (!courses || courses.length === 0) return;
    const rows = [];

    courses.forEach((course) => {
      (course.engagement || []).forEach((e) => {
        rows.push({
          courseId: course.id,
          courseTitle: course.title,
          date: e.date,
          active: e.active,
        });
      });
    });

    const csv = Papa.unparse(rows);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, `analytics-${new Date().toISOString().slice(0, 10)}.csv`);
  };

  // --- Export PDF ---
  const exportPDF = async () => {
    if (!reportRef.current) return;
    const canvas = await html2canvas(reportRef.current, { scale: 2 });
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF("p", "mm", "a4");

    const pageWidth = pdf.internal.pageSize.getWidth();
    const imgProps = pdf.getImageProperties(imgData);
    const imgWidth = pageWidth - 20;
    const imgHeight = (imgProps.height * imgWidth) / imgProps.width;

    pdf.addImage(imgData, "PNG", 10, 10, imgWidth, imgHeight);
    pdf.save(`analytics-${new Date().toISOString().slice(0, 10)}.pdf`);
  };

  // 🎨 --- Seven Bright Non-Black Colors for Pie Chart ---
  const PIE_COLORS = [
    "#3B82F6", // blue
    "#10B981", // green
    "#F59E0B", // amber
    "#EF4444", // red
    "#8B5CF6", // purple
    "#EC4899", // pink
    "#14B8A6", // teal
  ];

  const dailyActivity = (data?.heatmap ?? []).map((dayArr = [], i) => {
    const total = (dayArr ?? []).reduce((sum, cell) => sum + (cell?.count ?? 0), 0);
    const dayName = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][i] ?? `Day ${i + 1}`;
    return { name: dayName, value: total };
  });

  return (
    <div ref={reportRef} className="flex flex-col gap-6 p-6 theme-page min-h-screen font-sans">
      <h1
        className="text-3xl font-extrabold mb-4 border-b pb-2"
        style={{ color: "var(--primary)" }}
      >
        Learning Analytics Dashboard
      </h1>

      {/* Loading & Error */}
      {loading && (
        <div className="p-4 rounded-lg bg-yellow-50 text-yellow-800 border border-yellow-200">
          Loading analytics…
        </div>
      )}
      {!loading && error && (
        <div className="p-4 rounded-lg bg-red-50 text-red-800 border border-red-200 flex items-center justify-between">
          <div>{error}</div>
          <button
            onClick={() => location.reload()}
            className="px-3 py-1 rounded bg-red-600 text-white font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {/* Summary Cards */}
      <div className="flex flex-wrap gap-4">
        <div
          className="flex-1 min-w-[200px] rounded-xl p-5 text-center shadow-lg"
          style={{ backgroundColor: "var(--primary)", color: "white" }}
        >
          <div className="text-sm font-medium opacity-80">Total Learners</div>
          <div className="text-3xl font-bold mt-1">{data.summary.totalLearners}</div>
        </div>
        <div
          className="flex-1 min-w-[200px] rounded-xl p-5 text-center shadow-lg"
          style={{ backgroundColor: "var(--primary-accent)", color: "white" }}
        >
          <div className="text-sm font-medium opacity-80">Active This Week</div>
          <div className="text-3xl font-bold mt-1">{data.summary.activeThisWeek}</div>
        </div>
        <div
          className="flex-1 min-w-[200px] rounded-xl p-5 text-center shadow-lg"
          style={{ backgroundColor: "var(--primary-600)", color: "white" }}
        >
          <div className="text-sm font-medium opacity-80">Avg Completion Rate</div>
          <div className="text-3xl font-bold mt-1">
            {Math.round(data.summary.avgCompletionPct * 100)}%
          </div>
        </div>
      </div>

      {/* Engagement Section */}
      <div className="p-6 rounded-xl shadow-xl" style={{ backgroundColor: "var(--panel)" }}>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold" style={{ color: "var(--foreground)" }}>
            Course Engagement Over Time
          </h2>
          <select
            value={selectedCourse}
            onChange={(e) => setSelectedCourse(e.target.value)}
            style={{
              backgroundColor: "var(--input-bg)",
              color: "var(--foreground)",
              borderColor: "var(--border)",
            }}
            className="p-2 rounded-lg shadow-sm focus:ring transition duration-150"
          >
            {courses.length > 0 ? (
              courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))
            ) : (
              <option>No Courses Available</option>
            )}
          </select>
        </div>

        <div className="flex flex-wrap lg:flex-nowrap gap-6">
          <div className="flex-2 w-full lg:w-2/3 min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={selected?.engagement ?? []}>
                <CartesianGrid stroke="var(--border)" strokeDasharray="3 3" />
                <XAxis dataKey="date" tick={{ fill: "var(--foreground)", fontWeight: 600 }} />
                <YAxis tick={{ fill: "var(--foreground)" }} />
                <Tooltip
                  cursor={{ fill: "rgba(0,0,0,0.05)" }}
                  contentStyle={{
                    backgroundColor: "var(--panel-2)",
                    color: "var(--foreground)",
                    borderRadius: 8,
                  }}
                />
                <Bar
                  dataKey="active"
                  fill="var(--primary)"
                  radius={[6, 6, 0, 0]}
                  name="Active Learners"
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div
            className="flex-1 w-full lg:w-1/3 p-6 rounded-xl border shadow-inner"
            style={{
              backgroundColor: "var(--panel-2)",
              borderColor: "var(--border)",
              color: "var(--foreground)",
            }}
          >
            <h3 className="text-lg font-bold mb-3 border-b pb-2">
              {selected?.title ?? "Select a Course"}
            </h3>
            <div className="space-y-2">
              <p>
                <strong>Total Students:</strong> {selected?.students ?? "N/A"}
              </p>
              <p>
                <strong>Avg Time Spent:</strong> {selected?.avgTimeMinutes ?? "N/A"} mins
              </p>
              <p>
                <strong>Drop-off Rate:</strong>{" "}
                {Math.round((selected?.dropOffRate ?? 0) * 100)}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Activity Pie Chart */}
      <div className="p-6 rounded-xl shadow-xl" style={{ backgroundColor: "var(--panel)" }}>
        <h2
          className="text-xl font-semibold mb-6 border-b pb-2"
          style={{ color: "var(--foreground)" }}
        >
          Overall Weekly Activity Breakdown (All Courses)
        </h2>

        <div className="flex flex-col md:flex-row items-center justify-around gap-4">
          <div className="w-full md:w-1/2 h-[350px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={dailyActivity}
                  dataKey="value"
                  nameKey="name"
                  outerRadius={120}
                  innerRadius={60}
                  paddingAngle={5}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                >
                  {dailyActivity.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={PIE_COLORS[index % PIE_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} events`, name]}
                  contentStyle={{
                    backgroundColor: "var(--panel-2)",
                    color: "var(--foreground)",
                    borderRadius: 8,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="w-full md:w-1/2 flex flex-wrap justify-center md:justify-start gap-4 p-4">
            {dailyActivity.map((entry, index) => (
              <div
                key={entry.name}
                className="flex items-center gap-2 text-sm font-medium"
                style={{ color: "var(--foreground)" }}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    backgroundColor: PIE_COLORS[index % PIE_COLORS.length],
                  }}
                  className="rounded-full shadow-sm"
                />
                {entry.name} ({entry.value})
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Export Buttons */}
      <div className="flex gap-4 mt-4 justify-end">
        <button
          onClick={exportCSV}
          className="px-6 py-2 rounded-xl font-bold text-white"
          style={{ backgroundColor: "var(--primary)" }}
        >
          Export CSV
        </button>
        <button
          onClick={exportPDF}
          className="px-6 py-2 rounded-xl font-bold text-white"
          style={{ backgroundColor: "var(--primary-accent)" }}
        >
          Export PDF Report
        </button>
      </div>
    </div>
  );
}
