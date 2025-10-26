"use client";
import React, { useState, useMemo } from "react";

/* ===== Reusable Components ===== */
const Button = ({ children, onClick, type = "button", color = "primary" }) => {
  const base =
    "px-4 py-2 m-1 rounded-lg font-semibold transition-transform duration-200 shadow-md hover:scale-105 focus:outline-none";

  const colorMap = {
    primary:
      "text-white bg-[var(--primary)] hover:bg-[var(--primary-600)] border border-[var(--border)]",
    red: "text-white bg-red-600 hover:bg-red-700",
    yellow: "text-black bg-yellow-400 hover:bg-yellow-500",
    gray:
      "text-[var(--foreground)] bg-[var(--panel-2)] hover:bg-[var(--panel)] border border-[var(--border)]",
    green: "text-white bg-green-600 hover:bg-green-700",
  };

  return (
    <button
      type={type}
      onClick={onClick}
      className={`${base} ${colorMap[color] || colorMap.primary}`}
    >
      {children}
    </button>
  );
};

const Input = ({ type = "text", value, onChange, placeholder, onKeyDown }) => (
  <input
    type={type}
    value={value}
    onChange={onChange}
    onKeyDown={onKeyDown}
    placeholder={placeholder}
    className="w-full p-2 mb-3 text-sm rounded-md border border-[var(--border)] 
               bg-[var(--input-bg)] text-[var(--foreground)] 
               focus:border-[var(--primary)] focus:ring-2 focus:ring-[var(--primary-600)] focus:outline-none"
  />
);

const Modal = ({ isOpen, onClose, children }) => {
  if (!isOpen) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl p-6 rounded-xl shadow-2xl border border-[var(--border)] bg-[var(--panel)] text-[var(--foreground)]"
        onClick={(e) => e.stopPropagation()}
      >
        <Button onClick={onClose} color="red" className="absolute top-3 right-3">
          ✖
        </Button>
        {children}
      </div>
    </div>
  );
};

/* ===== Main Component ===== */
const ContentManagement = () => {
  const [lessons, setLessons] = useState([]);
  const [title, setTitle] = useState("");
  const [tags, setTags] = useState([]);
  const [newTag, setNewTag] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [summary, setSummary] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [videoFile, setVideoFile] = useState(null);
  const [pdfFile, setPdfFile] = useState(null);
  const [assignmentFile, setAssignmentFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("newest");

  /* ===== Tag Handlers ===== */
  const handleAddTag = (tag) => {
    const cleanTag = tag.trim();
    if (cleanTag && !tags.includes(cleanTag)) setTags([...tags, cleanTag]);
  };

  const handleTagKeyDown = (e) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      handleAddTag(newTag);
      setNewTag("");
    }
  };

  /* ===== Lesson Handlers ===== */
  const handleAddLesson = (e) => {
    e.preventDefault();
    if (!title.trim()) return alert("Enter lesson title!");
    setLessons([
      {
        id: Date.now(),
        title,
        tags,
        summary,
        published: isPublished,
        videoFile,
        pdfFile,
        assignmentFile,
      },
      ...lessons,
    ]);
    setTitle("");
    setTags([]);
    setNewTag("");
    setIsPublished(false);
    setSummary("");
    setVideoFile(null);
    setPdfFile(null);
    setAssignmentFile(null);
  };

  const handleGenerateSummary = () => {
    setSummary(`💡 AI-generated summary for "${title}"`);
    setShowPreview(true);
  };

  const togglePublished = (id) =>
    setLessons(
      lessons.map((lesson) =>
        lesson.id === id ? { ...lesson, published: !lesson.published } : lesson
      )
    );

  const removeLesson = (id) => setLessons(lessons.filter((lesson) => lesson.id !== id));

  /* ===== Filtered & Sorted Lessons ===== */
  const filteredLessons = useMemo(() => {
    let result = lessons.filter(
      (l) =>
        l.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        l.tags.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase()))
    );
    if (sortBy === "published") result.sort((a, b) => b.published - a.published);
    if (sortBy === "newest") result.sort((a, b) => b.id - a.id);
    return result;
  }, [lessons, searchTerm, sortBy]);

  const publishedCount = lessons.filter((l) => l.published).length;
  const draftCount = lessons.length - publishedCount;

  return (
    <div
      className="flex-1 min-h-screen overflow-auto p-6 lg:p-12 transition-all duration-300"
      style={{
        backgroundColor: "var(--background)",
        color: "var(--foreground)",
      }}
    >
      {/* ===== Add Lesson Form ===== */}
      <form
        onSubmit={handleAddLesson}
        className="p-6 mb-6 rounded-xl shadow-md border border-[var(--border)] bg-[var(--panel)]"
      >
        <h2 className="text-2xl font-semibold text-[var(--primary)] mb-4">
          Add New Lesson
        </h2>

        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Lesson Title"
        />

        {/* Tags */}
        <div className="flex flex-wrap gap-2 mb-3">
          {tags.map((tag, idx) => (
            <span
              key={idx}
              className="px-3 py-1 text-sm bg-[var(--primary-600)]/20 text-[var(--primary)] rounded-full flex items-center gap-1"
            >
              {tag}
              <button
                type="button"
                className="ml-1 text-red-400 hover:text-red-500"
                onClick={() => setTags(tags.filter((t) => t !== tag))}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        <Input
          value={newTag}
          onChange={(e) => setNewTag(e.target.value)}
          onKeyDown={handleTagKeyDown}
          placeholder="Add course tags (press Enter or comma)"
        />

        <Input
          value={summary}
          onChange={(e) => setSummary(e.target.value)}
          placeholder="Lesson Summary"
        />

        <div className="flex items-center gap-2 mb-4">
          <input
            type="checkbox"
            checked={isPublished}
            onChange={() => setIsPublished(!isPublished)}
            className="accent-[var(--primary)]"
          />
          <label className="font-medium">Publish</label>
        </div>

        {/* File Uploads */}
        <div className="space-y-3 mb-4">
          {["Video", "PDF", "Assignment"].map((type) => {
            const stateMap = {
              Video: [videoFile, setVideoFile, "video/*"],
              PDF: [pdfFile, setPdfFile, ".pdf"],
              Assignment: [assignmentFile, setAssignmentFile, "*"],
            };
            const [fileState, setFileState, accept] = stateMap[type];
            return (
              <label key={type} className="block">
                <span className="font-semibold">Upload {type}:</span>
                <input
                  type="file"
                  accept={accept}
                  onChange={(e) => setFileState(e.target.files[0])}
                  className="mt-1 text-sm file:bg-[var(--panel-2)] file:text-[var(--foreground)] file:px-3 file:py-1 file:rounded-md file:border file:border-[var(--border)] file:cursor-pointer hover:file:bg-[var(--panel)]"
                />
                {fileState && (
                  <p className="text-[var(--foreground)]/70 text-sm mt-1">
                    {fileState.name}
                  </p>
                )}
              </label>
            );
          })}
        </div>

        <div className="flex flex-wrap gap-3">
          <Button type="button" onClick={handleGenerateSummary} color="gray">
            Preview AI Summary
          </Button>
          <Button type="submit" color="primary">
            Save Lesson
          </Button>
        </div>
      </form>

      {/* Modal */}
      <Modal isOpen={showPreview} onClose={() => setShowPreview(false)}>
        <h3 className="text-lg font-semibold text-[var(--primary)] mb-2">
          AI-Generated Summary Preview
        </h3>
        <p>{summary}</p>
        <p className="text-sm opacity-70 mt-3 italic">
          You can edit the summary or publish the lesson after previewing.
        </p>
      </Modal>

      {/* Lessons List */}
      <div className="w-full">
        <div className="flex flex-col md:flex-row justify-between items-center mb-4 gap-4">
          <h2 className="text-2xl font-semibold text-[var(--primary)]">
            Lessons ({lessons.length})
          </h2>
          <div className="flex gap-2 flex-wrap">
            <Input
              placeholder="Search lessons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <select
              className="p-2 rounded-md border border-[var(--border)] bg-[var(--panel-2)] text-[var(--foreground)]"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
            >
              <option value="newest">Sort: Newest</option>
              <option value="published">Sort: Published</option>
            </select>
          </div>
        </div>

        <div className="flex gap-4 mb-4 text-sm">
          <span className="text-green-500 font-medium">
            Published: {publishedCount}
          </span>
          <span className="text-yellow-500 font-medium">
            Draft: {draftCount}
          </span>
        </div>

        {filteredLessons.length === 0 ? (
          <p className="opacity-70">No lessons found.</p>
        ) : (
          <ul className="space-y-4">
            {filteredLessons.map((lesson) => (
              <li
                key={lesson.id}
                className="p-4 rounded-xl border border-[var(--border)] bg-[var(--panel)] shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <strong className="text-lg">{lesson.title}</strong>
                  <span
                    className={`font-bold ${
                      lesson.published ? "text-green-500" : "text-yellow-500"
                    }`}
                  >
                    {lesson.published ? "Published" : "Draft"}
                  </span>
                </div>

                <p className="mt-2 opacity-90">{lesson.summary}</p>

                <div className="flex flex-wrap gap-2 mt-3">
                  {lesson.tags.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 text-xs bg-[var(--primary-600)]/20 text-[var(--primary)] rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="mt-3 text-sm opacity-75 space-y-1">
                  {lesson.videoFile && <p>🎬 Video: {lesson.videoFile.name}</p>}
                  {lesson.pdfFile && <p>📄 PDF: {lesson.pdfFile.name}</p>}
                  {lesson.assignmentFile && (
                    <p>📝 Assignment: {lesson.assignmentFile.name}</p>
                  )}
                </div>

                <div className="flex gap-2 mt-3">
                  <Button
                    onClick={() => togglePublished(lesson.id)}
                    color={lesson.published ? "red" : "green"}
                  >
                    {lesson.published ? "Unpublish" : "Publish"}
                  </Button>
                  <Button onClick={() => removeLesson(lesson.id)} color="red">
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default ContentManagement;
