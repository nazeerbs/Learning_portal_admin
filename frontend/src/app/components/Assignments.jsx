"use client";

import React, { useState, useMemo, useEffect } from "react";

/* ---------------- MOCK DATA ---------------- */
const mockPendingSubmissions = [
  { id: "101", student: "Jagadeesh Chowdary", course: "AI Programming", date: "2025-10-10" },
  { id: "102", student: "Liam K.", course: "Data Science", date: "2025-10-09" },
  { id: "103", student: "Sophia L.", course: "Web Development", date: "2025-10-08" },
  { id: "104", student: "John D.", course: "Cybersecurity", date: "2025-10-07" },
  { id: "105", student: "Emma W.", course: "AI Programming", date: "2025-10-06" },
  { id: "106", student: "Olivia P.", course: "Data Science", date: "2025-10-05" },
  { id: "107", student: "James T.", course: "Web Development", date: "2025-10-04" },
  { id: "108", student: "Isabella R.", course: "Cybersecurity", date: "2025-10-03" },
  { id: "109", student: "Mia W.", course: "AI Programming", date: "2025-10-02" },
];

const getPendingSubmissions = async () => {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return mockPendingSubmissions;
};

/* ---------------- MOCK SUBMISSION ---------------- */
const mockSubmission = {
  id: "101",
  assignmentName: "Project 3: Sentiment Analysis Model",
  student: "Ava M. (ava101)",
  submissionContent: `// Python Code Submission for Project 3
import pandas as pd
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

data = [{'text': 'Great job', 'sentiment': 1}, {'text': 'Terrible service', 'sentiment': 0}]
df = pd.DataFrame(data)

vectorizer = TfidfVectorizer()
X = vectorizer.fit_transform(df['text'])
y = df['sentiment']

model = LogisticRegression()
model.fit(X, y)

print('Model trained successfully.')`,
  aiFlag: { reason: "High Plagiarism: 85% similarity found in code block. AI auto-grade cancelled.", type: "danger" },
  gradingCriteria: [
    "Code Readability and Comments",
    "Model Accuracy and Performance",
    "Correct Use of Libraries",
    "Project Requirements Fulfilled",
  ],
  maxScore: 10,
};

const mockAIFeedback = { suggestedScore: 9.0 };

/* ---------------- GRADING FORM ---------------- */
function GradingForm({ maxScore, criteria }) {
  const [selectedGrades, setSelectedGrades] = useState({});
  const [feedback, setFeedback] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  const gradeOptions = [
    { label: "Poor", value: 0.4, color: "bg-red-500" },
    { label: "Below", value: 0.6, color: "bg-orange-500" },
    { label: "Avg", value: 0.8, color: "bg-yellow-500" },
    { label: "Good", value: 0.9, color: "bg-blue-500" },
    { label: "Excellent", value: 1.0, color: "bg-green-500" },
  ];

  const totalScore = useMemo(() => {
    return criteria.reduce((total, _, index) => {
      const gradeIndex = selectedGrades[index];
      if (gradeIndex === undefined) return total;
      return total + gradeOptions[gradeIndex].value * (maxScore / criteria.length);
    }, 0);
  }, [selectedGrades, criteria, maxScore]);

  const handleGradeChange = (criteriaIndex, gradeIndex) => {
    setSelectedGrades((prev) => ({ ...prev, [criteriaIndex]: gradeIndex }));
    setIsSubmitted(false);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitted(true);
    setTimeout(() => setIsSubmitted(false), 3000);
  };

  return (
    <div className="bg-[var(--panel)] text-[var(--foreground)] h-full border border-[var(--border)] shadow-md rounded-lg flex flex-col transition-colors duration-300">
      <div className="p-3 border-b border-[var(--border)] bg-[var(--panel-2)] text-center rounded-t-lg">
        <h2 className="text-[18px] font-bold text-[var(--primary)]">📘 Grade Submission</h2>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 flex flex-col justify-between">
        <div className="p-3 overflow-y-auto">
          {criteria.map((name, index) => (
            <div key={index} className="bg-[var(--panel)] border border-[var(--border)] p-2 mb-2 rounded transition-colors duration-300">
              <div className="flex justify-between mb-1">
                <h4 className="font-semibold text-[var(--foreground)] text-[14px]">{name}</h4>
                <span className="text-[14px] font-bold text-[var(--primary)]">
                  {(selectedGrades[index] !== undefined
                    ? (gradeOptions[selectedGrades[index]].value * (maxScore / criteria.length)).toFixed(1)
                    : "0.0")}{" "}
                  / {(maxScore / criteria.length).toFixed(1)}
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2">
                {gradeOptions.map((option, gradeIndex) => (
                  <button
                    key={gradeIndex}
                    type="button"
                    onClick={() => handleGradeChange(index, gradeIndex)}
                    className={`px-2 py-1 rounded text-[14px] font-medium transition-all shadow-md ${
                      selectedGrades[index] === gradeIndex
                        ? `${option.color} text-white shadow-lg`
                        : "bg-[var(--panel-2)] text-[var(--foreground)] hover:bg-[var(--panel)] hover:scale-105"
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          ))}

          <div className="flex justify-between items-center bg-[var(--panel-2)] border border-[var(--border)] rounded p-2 mt-3">
            <span className="font-bold text-[var(--foreground)] text-[14px]">Total</span>
            <span className="text-[18px] font-extrabold text-[var(--primary)]">
              {totalScore.toFixed(1)} / {maxScore}
            </span>
          </div>

          <div className="flex items-center bg-blue-50 border border-blue-200 rounded p-2 mt-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full mr-2"></div>
            <span className="text-[14px] font-semibold text-blue-700">
              AI Suggested: {mockAIFeedback.suggestedScore.toFixed(1)} / {maxScore}
            </span>
          </div>

          <div className="mt-3">
            <label className="block text-[14px] font-semibold text-[var(--foreground)] mb-1">Feedback</label>
            <textarea
              value={feedback}
              onChange={(e) => setFeedback(e.target.value)}
              placeholder="Add feedback..."
              rows={3}
              className="w-full p-2 border border-[var(--border)] rounded focus:ring-1 focus:ring-[var(--primary)] focus:border-[var(--primary)] text-[14px] resize-none bg-[var(--panel-2)] text-[var(--foreground)] transition-colors duration-300"
            />
          </div>

          {isSubmitted && (
            <div className="mt-2 p-2 bg-green-100 border border-green-200 text-green-700 rounded font-semibold flex items-center text-[14px]">
              ✅ Published Successfully
            </div>
          )}
        </div>

        <div className="p-3 border-t border-[var(--border)]">
          <button
            type="submit"
            className="w-full py-2 bg-[var(--primary)] text-white font-bold rounded hover:opacity-90 transition text-[14px]"
            disabled={isSubmitted}
          >
            {isSubmitted ? "Publishing..." : "Finalize & Publish"}
          </button>
        </div>
      </form>
    </div>
  );
}

/* ---------------- AI FLAG ALERT ---------------- */
const AiFlagAlert = ({ flag }) => {
  if (!flag) return null;
  const color =
    flag.type === "danger"
      ? "bg-red-100 border-red-400 text-red-700"
      : "bg-yellow-100 border-yellow-400 text-yellow-700";

  return (
    <div className={`p-3 mb-4 border-l-4 rounded-lg font-medium ${color}`}>
      <p className="flex items-center gap-2 text-[14px]">
        ⚠️ <span className="font-bold">AI Flag:</span> {flag.reason}
      </p>
    </div>
  );
};

/* ---------------- MAIN PAGE ---------------- */
export default function AssignmentPage() {
  const [selectedId, setSelectedId] = useState(null);
  const [submissions, setSubmissions] = useState([]);

  useEffect(() => {
    getPendingSubmissions().then(setSubmissions);
  }, []);

  return (
    <div className="theme-page min-h-screen px-6 py-4 transition-colors duration-300">
      <h1 className="text-[28px] font-bold mb-4 border-b border-[var(--border)] pb-2 text-center text-[var(--foreground)]">
        Assignment Dashboard 🧾
      </h1>

      {!selectedId ? (
        <div className="w-full overflow-auto bg-[var(--panel)] shadow-lg rounded-xl border border-[var(--border)] transition-colors duration-300">
          <table className="w-full border-collapse table-fixed">
            <thead className="bg-[var(--panel-2)] border-b border-[var(--border)]">
              <tr className="text-[14px] font-bold uppercase text-[var(--foreground)] text-left">
                <th className="px-5 py-3 w-[40%]">Student</th>
                <th className="px-5 py-3 w-[30%]">Course</th>
                <th className="px-5 py-3 w-[20%]">Date</th>
                <th className="px-5 py-3 w-[10%] text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {submissions.map((s, i) => (
                <tr
                  key={s.id}
                  className={`hover:bg-[var(--panel-2)] transition-colors duration-300 ${
                    i !== submissions.length - 1 ? "border-b border-[var(--border)]" : ""
                  }`}
                >
                  <td className="px-5 py-3 text-[14px] font-medium">{s.student}</td>
                  <td className="px-5 py-3 text-[14px]">{s.course}</td>
                  <td className="px-5 py-3 text-[14px]">{s.date}</td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => setSelectedId(s.id)}
                      className="text-[var(--primary)] hover:underline font-semibold text-[14px]"
                    >
                      Review →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="max-w-7xl mx-auto mt-4">
          <div className="flex justify-between mb-4 items-center">
            <button
              onClick={() => setSelectedId(null)}
              className="px-4 py-2 border border-[var(--primary)] text-[var(--primary)] rounded hover:bg-[var(--primary)] hover:text-white transition text-[14px]"
            >
              ← Back
            </button>
            <div className="text-center">
              <h2 className="text-[22px] font-bold text-[var(--foreground)]">{mockSubmission.assignmentName}</h2>
              <p className="text-[14px] text-[var(--primary)]">Student: {mockSubmission.student}</p>
            </div>
          </div>

          <AiFlagAlert flag={mockSubmission.aiFlag} />

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-220px)]">
            <div className="lg:col-span-2 bg-[var(--panel)] p-4 rounded-xl shadow-lg font-mono text-[14px] overflow-auto text-[var(--foreground)] border border-gray-400 transition-colors duration-300">
              <pre className="whitespace-pre-wrap">{mockSubmission.submissionContent}</pre>
            </div>
            <div className="lg:col-span-1 h-full">
              <GradingForm maxScore={mockSubmission.maxScore} criteria={mockSubmission.gradingCriteria} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
