"use client";
import React, { useEffect, useState, useMemo } from "react";
import Sidebar from "./Sidebar";
import Navbar from "./NavBar";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Tooltip,
  Legend,
  Cell,
} from "recharts";

const STORAGE_KEY = "lms_demo_data_v2";

// ✅ Public images mapping
const imageMap = {
  "c-1": "/assest/courses/c-1.jpg",
  "c-2": "/assest/courses/c-2.jpg",
  "c-3": "/assest/courses/c-3.jpg",
  "c-4": "/assest/courses/c-4.jpg",
  "c-5": "/assest/courses/c-5.jpg",
  "c-6": "/assest/courses/c-6.jpg",
};

// ✅ Default data
const initialData = {
  students: [
    { id: "s-1", name: "Alice Johnson", progress: 80 },
    { id: "s-2", name: "Bob Martin", progress: 45 },
    { id: "s-3", name: "Charlie Smith", progress: 60 },
    { id: "s-4", name: "Jagadeesh", progress: 90 },
  ],
};

const COLORS = [
  "#FF6384",
  "#36A2EB",
  "#FFCE56",
  "#4BC0C0",
  "#9966FF",
  "#FF9F40",
];

export default function Dashboard() {
  const [data, setData] = useState(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const loaded = raw ? JSON.parse(raw) : initialData;
      loaded.courses =
        loaded?.courses?.map((c) => ({
          ...c,
          image: imageMap[c.id] || c.image,
        })) || [];
      return loaded;
    } catch {
      return initialData;
    }
  });
  
  const [alert, setAlert] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("none");

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  useEffect(() => {
    const interval = setInterval(() => {
      setData((prev) => ({
        ...prev,
        students: prev.students.map((s) => ({
          ...s,
          progress: Math.min(100, s.progress + Math.floor(Math.random() * 3)),
        })),
      }));
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const showAlert = (message) => {
    setAlert({ message });
    setTimeout(() => setAlert(null), 3000);
  };

  // ✅ Mock course data
  const courses = [
    { id: "c-1", title: "React for Beginners", students: 12, active: true, completed: 80, image: imageMap["c-1"] },
    { id: "c-2", title: "Advanced Node.js", students: 5, active: true, completed: 45, image: imageMap["c-2"] },
    { id: "c-3", title: "Python Basics", students: 8, active: true, completed: 100, image: imageMap["c-3"] },
    { id: "c-4", title: "Machine Learning", students: 10, active: true, completed: 60, image: imageMap["c-4"] },
    { id: "c-5", title: "Data Structures", students: 6, active: false, completed: 30, image: imageMap["c-5"] },
    { id: "c-6", title: "Cyber Security", students: 15, active: true, completed: 25, image: imageMap["c-6"] },
  ];

  const filteredCourses = useMemo(() => {
    return courses
      .filter((course) => 
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) &&
        (statusFilter === "all" || (statusFilter === "active" ? course.active : !course.active))
      )
      .sort((a, b) => {
        if (sortOrder === "asc") return a.completed - b.completed;
        if (sortOrder === "desc") return b.completed - a.completed;
        return 0;
      });
  }, [searchTerm, statusFilter, sortOrder, courses]);

  const students = data?.students || [];
  const totalCourses = courses.length;
  const activeCourses = courses.filter((c) => c.active).length;
  const completedCourses = courses.filter((c) => !c.active).length;
  const enrolledCourses = courses.reduce((sum, c) => sum + (c.students || 0), 0);
  const totalStudents = students.length;
  const activeSessions = Math.floor(Math.random() * totalStudents + 1);

  const styles = {
    page: {
      display: "flex",
      backgroundColor: "var(--panel)",
      color: "var(--foreground)",
      borderColor: "var(--border)",
      minHeight: "100vh",
      fontFamily: "Arial, sans-serif",
    },
    contentWrapper: {
      flex: 1,
      display: "flex",
      flexDirection: "column",
    },
    mainContent: {
      flex: 1,
      padding: "80px 10px",
    },
    alert: {
      padding: 12,
      marginBottom: 15,
      borderRadius: 8,
      background: "#000",
      color: "#fff",
      fontWeight: 500,
      boxShadow: "0 2px 6px rgba(0,0,0,0.3)",
    },
    card: {
      backgroundColor: "var(--panel)",
      color: "var(--foreground)",
      borderColor: "var(--border)",
      borderRadius: 12,
      padding: 25,
      marginBottom: 25,
      boxShadow: "0 5px 15px rgba(0,0,0,0.3)",
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(4, 1fr)",
      gap: 40,
      marginBottom: 25,
    },
    statsCard: {
      background: "#fff",
      color: "#000",
      padding: 20,
      borderRadius: 10,
      textAlign: "center",
      boxShadow: "0 2px 10px rgba(0,0,0,0.3)",
    },
  };

  return (
    <div style={styles.page}>
      <Sidebar />
      <div style={styles.contentWrapper}>
        <Navbar />
        <div style={styles.mainContent}>
          {alert && <div style={styles.alert}>{alert.message}</div>}

          {/* Admin Overview */}
          <div style={styles.statsGrid}>
            <div style={styles.statsCard}>Total Students: {totalStudents}</div>
            <div style={styles.statsCard}>Active Sessions: {activeSessions}</div>
            <div style={styles.statsCard}>System Alerts: {alert ? 1 : 0}</div>
            <div style={styles.statsCard}>Total Courses: {totalCourses}</div>
          </div>

          {/* Instructor Overview */}
          <div style={styles.statsGrid}>
            <div style={styles.statsCard}>Enrolled Courses: {enrolledCourses}</div>
            <div style={styles.statsCard}>Active Courses: {activeCourses}</div>
            <div style={styles.statsCard}>Completed Courses: {completedCourses}</div>
            <div style={styles.statsCard}>Instructor Role: Instructor</div>
          </div>

          {/* Track Course Progress */}
          <div style={styles.card}>
            <h1 style={{ fontSize: "20px", paddingBottom: "16px", fontWeight: "bold" }}>Track Course Progress</h1>

            {/* Search + Filters */}
            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", gap: "10px" }}>
              <input
                type="text"
                placeholder="Search courses..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: "1 1 40%",
                  minWidth: "200px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--input-bg)",
                  color: "var(--foreground)",
                  fontSize: "14px",
                  boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
                  transition: "all 0.3s",
                }}
              />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                style={{
                  flex: "0 0 120px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--input-bg)",
                  color: "var(--foreground)",
                  fontSize: "14px",
                }}
              >
                <option value="all">All Courses</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
                style={{
                  flex: "0 0 150px",
                  padding: "10px 12px",
                  borderRadius: "8px",
                  border: "1px solid var(--border)",
                  backgroundColor: "var(--input-bg)",
                  color: "var(--foreground)",
                  fontSize: "14px",
                }}
              >
                <option value="none">Sort by Progress</option>
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 50 }}>
              {filteredCourses.length > 0 ? (
                filteredCourses.map((c) => <CourseCard key={c.id} course={c} searchTerm={searchTerm} />)
              ) : (
                <div style={{ gridColumn: "1 / -1", textAlign: "center", color: "var(--foreground)", fontSize: "16px" }}>
                  No courses found.
                </div>
              )}
            </div>
          </div>

          {/* Student Progress Visualization */}
          <div className="p-6 rounded-xl shadow-xl" style={{ backgroundColor: "var(--panel)", marginBottom: "30px" }}>
            <h2 className="text-xl font-semibold mb-6 border-b pb-2" style={{ color: "var(--foreground)" }}>
              Student Progress Visualization
            </h2>

            <div className="flex flex-col md:flex-row items-center justify-around gap-4">
              <div className="w-full md:w-1/2 h-[350px]">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.students}
                      dataKey="progress"
                      nameKey="name"
                      outerRadius={120}
                      innerRadius={60}
                      paddingAngle={5}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    >
                      {data.students.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [`${value}% Progress`, name]}
                      contentStyle={{
                        backgroundColor: "var(--panel-2)",
                        color: "var(--foreground)",
                        borderRadius: 8,
                      }}
                    />
                    <Legend wrapperStyle={{ color: "var(--foreground)" }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ✅ CourseCard with Play button
function CourseCard({ course, searchTerm }) {
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const timeout = setTimeout(() => setProgress(course.completed), 200);
    return () => clearTimeout(timeout);
  }, [course.completed]);

  const titleHighlight = searchTerm
    ? course.title.replace(new RegExp(searchTerm, "gi"), (match) => `<mark>${match}</mark>`)
    : course.title;

  const handlePlayCourse = () => {
    alert(`Playing course: ${course.title}`);
    // You can replace this with actual navigation or course player logic
  };

  return (
    <div
      style={{
        background: "#fff",
        color: "#333",
        borderRadius: 12,
        padding: 20,
        width: "100%",
        boxShadow: "0 6px 15px rgba(0,0,0,0.3)",
        cursor: "pointer",
        transition: "transform 0.3s, box-shadow 0.3s",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = "scale(1.05)";
        e.currentTarget.style.boxShadow = "0 12px 25px rgba(0,0,0,0.5)";
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = "scale(1)";
        e.currentTarget.style.boxShadow = "0 6px 15px rgba(0,0,0,0.3)";
      }}
    >
      <img
        src={course.image}
        alt={course.title}
        style={{
          width: "100%",
          height: 200,
          objectFit: "cover",
          borderRadius: 10,
          marginBottom: 12,
        }}
      />
      <h4
        style={{ margin: "10px 0 5px 0", textAlign: "left" }}
        dangerouslySetInnerHTML={{ __html: titleHighlight }}
      />
      <div style={{ fontSize: 14, color: "#333", marginBottom: 10, textAlign: "left" }}>
        {course.students} 👥 students • {course.active ? "Active" : "Archived"}
      </div>
      <div style={{ height: 16, background: "#111", borderRadius: 8, overflow: "hidden" }}>
        <div
          style={{
            width: `${progress}%`,
            height: "100%",
            background: "linear-gradient(90deg, #333, #00ffffff)",
            transition: "width 1s ease-in-out",
          }}
        />
      </div>
      <div style={{ marginTop: 5, fontSize: 13, color: "#333" }}>{progress}% Completed</div>

      {/* ✅ Play Button */}
      <button
        onClick={handlePlayCourse}
        style={{
          marginTop: 12,
          width: "100%",
          padding: "10px 0",
          borderRadius: 8,
          border: "none",
          backgroundColor: "#36A2EB",
          color: "#fff",
          fontWeight: "bold",
          cursor: "pointer",
          transition: "background 0.3s",
        }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#2b8cd8")}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#36A2EB")}
      >
        ▶ Play Course
      </button>
    </div>
  );
}
