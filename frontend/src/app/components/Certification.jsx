"use client";

import React, { useState, useMemo } from "react";
import { Download, Loader2, Copy } from "lucide-react";

// --- Mock Data ---
const mockCertificates = [
  { id: "G99-2025-A1001", name: "AI Foundations Masterclass", issued: "2025-06-15", progress: 100, type: "AI" },
  { id: "G99-2025-P2004", name: "Advanced Python for Data Science", issued: "2025-07-22", progress: 100, type: "Python" },
  { id: "G99-2025-W1011", name: "Web Development Fundamentals", issued: "2025-08-01", progress: 100, type: "Web" },
  { id: "G99-2025-M3005", name: "Machine Learning with Keras", issued: "2025-10-10", progress: 100, type: "AI" },
  { id: "G99-2025-D4002", name: "Deep Learning with PyTorch", issued: "2025-11-05", progress: 100, type: "AI" },
  { id: "G99-2025-J5003", name: "JavaScript Modern Frameworks", issued: "2025-12-01", progress: 100, type: "Web" },
];

const mockStats = { earned: mockCertificates.length, inProgress: 0, skillsMastered: 8 };

// --- Helper Components ---
const StatCard = ({ title, count, bgColor, icon }) => (
  <div
    className={`p-6 ${bgColor} rounded-xl shadow-sm flex justify-between items-center backdrop-blur-sm border transition duration-300 hover:shadow-md`}
  >
    <div>
      <h3 className="text-sm font-semibold uppercase text-[var(--foreground)]/70 mb-1">{title}</h3>
      <p className="text-4xl font-extrabold text-[var(--foreground)]">{count}</p>
    </div>
    <div className="text-3xl text-[var(--foreground)]/60">{icon}</div>
  </div>
);

const CertificateCard = ({ cert }) => {
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    await new Promise((resolve) => setTimeout(resolve, 1500)); // simulate download
    console.log(`Downloaded ${cert.name}`);
    setIsDownloading(false);
  };

  const handleCopyID = () => {
    navigator.clipboard.writeText(cert.id);
    alert(`Copied Certificate ID: ${cert.id}`);
  };

  return (
    <div className="flex justify-between items-center p-6 bg-[var(--panel)] text-[var(--foreground)] rounded-xl shadow-md mb-4 border border-[var(--border)] hover:shadow-lg transition duration-200">
      <div>
        <h3 className="text-xl font-bold mb-1">{cert.name}</h3>
        <p className="text-sm opacity-80">Issued: {cert.issued}</p>
        <p className="text-xs mt-1 flex items-center space-x-2 opacity-75">
          <span>ID: {cert.id}</span>
          <button
            onClick={handleCopyID}
            className="p-1 hover:bg-[var(--panel-2)] rounded transition"
            title="Copy Certificate ID"
          >
            <Copy className="h-4 w-4 opacity-70" />
          </button>
        </p>
        {cert.progress < 100 && (
          <div className="mt-2 bg-gray-300/30 dark:bg-gray-700/40 rounded-full h-2 w-full">
            <div
              className="bg-[var(--primary)] h-2 rounded-full transition-all"
              style={{ width: `${cert.progress}%` }}
            />
          </div>
        )}
      </div>
      <button
        onClick={handleDownload}
        disabled={isDownloading}
        className={`flex items-center space-x-2 px-4 py-2 font-semibold rounded-lg shadow-md transition duration-150 ${
          isDownloading
            ? "bg-[var(--primary-600)]/60 cursor-not-allowed"
            : "bg-[var(--primary)] text-white hover:bg-[var(--primary-600)]"
        }`}
      >
        {isDownloading ? (
          <>
            <Loader2 className="h-5 w-5 animate-spin" />
            <span>Generating...</span>
          </>
        ) : (
          <>
            <Download className="h-5 w-5" />
            <span>Download PDF</span>
          </>
        )}
      </button>
    </div>
  );
};

// --- Main Component ---
export default function CertificatesPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("earned");
  const [sortField, setSortField] = useState("issued");
  const [sortAsc, setSortAsc] = useState(true);

  const filteredCertificates = useMemo(() => {
    let filtered = [...mockCertificates];
    if (filterStatus === "earned") filtered = filtered.filter((c) => c.progress === 100);
    if (filterStatus === "inProgress") filtered = filtered.filter((c) => c.progress < 100);
    if (searchTerm) {
      const lower = searchTerm.toLowerCase();
      filtered = filtered.filter(
        (c) => c.name.toLowerCase().includes(lower) || c.id.toLowerCase().includes(lower)
      );
    }
    filtered.sort((a, b) => {
      let valA = a[sortField],
        valB = b[sortField];
      if (sortField === "issued") (valA = new Date(a.issued)), (valB = new Date(b.issued));
      if (valA > valB) return sortAsc ? 1 : -1;
      if (valA < valB) return sortAsc ? -1 : 1;
      return 0;
    });
    return filtered;
  }, [searchTerm, filterStatus, sortField, sortAsc]);

  const totalEarned = mockCertificates.filter((c) => c.progress === 100).length;

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] transition-colors duration-500">
      <div className="w-full px-6 lg:px-12 py-8">
        <h1 className="text-4xl font-bold mb-2 text-center lg:text-left">Certifications 🏅</h1>
        <p className="text-lg mb-10 text-center lg:text-left text-[var(--primary)]">
          Track your achievements and showcase your skills.
        </p>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          <StatCard title="Certificates Earned" count={totalEarned} bgColor="bg-yellow-200/40" icon="🎓" />
          <StatCard title="In Progress" count={mockStats.inProgress} bgColor="bg-blue-200/40" icon="⏱️" />
          <StatCard title="Skills Mastered" count={mockStats.skillsMastered} bgColor="bg-green-200/40" icon="✅" />
        </div>

        {/* Search & Filter */}
        <div className="flex flex-col md:flex-row items-center gap-4 mb-8">
          <input
            type="text"
            placeholder="🔍 Search by course name or certificate ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full md:w-1/2 p-3 border border-[var(--border)] rounded-xl shadow-sm 
                       focus:border-[var(--primary)] focus:ring-1 focus:ring-[var(--primary)] 
                       bg-[var(--panel)] text-[var(--foreground)] placeholder:text-[var(--foreground)]/60 transition"
          />
          <div className="flex gap-3">
            {["earned", "inProgress", "all"].map((status) => (
              <button
                key={status}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  filterStatus === status
                    ? "bg-[var(--primary)] text-white"
                    : "bg-[var(--panel-2)] text-[var(--foreground)] hover:bg-[var(--panel)]"
                }`}
                onClick={() => setFilterStatus(status)}
              >
                {status === "earned" ? "Earned" : status === "inProgress" ? "In Progress" : "All"}
              </button>
            ))}
          </div>
          <button
            className="px-4 py-2 rounded-lg bg-[var(--panel-2)] text-[var(--foreground)] hover:bg-[var(--panel)] transition"
            onClick={() => setSortAsc(!sortAsc)}
          >
            Sort {sortAsc ? "↑" : "↓"}
          </button>
        </div>

        {/* Certificates List */}
        <h2 className="text-2xl font-bold mb-4 border-b pb-2 border-[var(--border)]">
          Certificates ({filteredCertificates.length})
        </h2>
        {filteredCertificates.length > 0 ? (
          filteredCertificates.map((cert) => <CertificateCard key={cert.id} cert={cert} />)
        ) : (
          <div className="p-6 bg-[var(--panel)] rounded-xl shadow-md border border-[var(--border)] mb-4">
            <p className="opacity-80">No certificates found matching “{searchTerm}”.</p>
          </div>
        )}
      </div>
    </div>
  );
}
