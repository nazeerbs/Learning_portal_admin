"use client";

import React, { useState, useRef, useEffect } from "react";
import { CHAT_MESSAGES, QUICK_ACTIONS, RECENT_QUERIES, FORUMS_POSTS } from "./Constants";

/* -------------------------------------------
   💬 Header Component
------------------------------------------- */
const Header = () => (
  <header
    className="flex justify-between items-center px-4 py-3 flex-shrink-0 border-b"
    style={{
      backgroundColor: "var(--navbar-bg)",
      borderColor: "var(--border)",
      color: "var(--foreground)",
    }}
  >
    <h1 className="text-lg font-semibold">Mentor Chat</h1>
    <button
      className="text-sm px-3 py-1 rounded-md transition"
      style={{
        backgroundColor: "var(--primary)",
        color: "var(--panel)",
      }}
    >
      Menu
    </button>
  </header>
);

/* -------------------------------------------
   🧱 Reusable Components
------------------------------------------- */
const CodeBlock = ({ code, language }) => (
  <div className="mt-2">
    <div
      className="px-3 py-1 rounded-t-md flex justify-between items-center text-xs"
      style={{
        backgroundColor: "var(--code-header-bg)",
        color: "var(--foreground)",
      }}
    >
      <span>{language}</span>
      <div className="flex space-x-1">
        <div className="w-2.5 h-2.5 rounded-full bg-red-500"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-yellow-500"></div>
        <div className="w-2.5 h-2.5 rounded-full bg-green-500"></div>
      </div>
    </div>
    <pre
      className="p-4 rounded-b-md text-sm whitespace-pre-wrap break-all"
      style={{
        backgroundColor: "var(--code-header-fg)",
        color: "var(--foreground)",
      }}
    >
      <code className={`language-${language}`}>{code}</code>
    </pre>
  </div>
);

const Message = ({ message, onReact }) => {
  const isAI = message.sender === "ai";
  return (
    <div className={`flex items-start gap-3 ${isAI ? "" : "flex-row-reverse"}`}>
      <div
        className="flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
        style={{
          backgroundColor: isAI ? "var(--primary)" : "var(--panel-2)",
          color: "var(--panel)",
        }}
      >
        {isAI ? "AI" : "U"}
      </div>
      <div className={`flex flex-col max-w-md ${isAI ? "items-start" : "items-end"}`}>
        <div
          className="p-3"
          style={{
            backgroundColor: isAI ? "var(--panel-2)" : "var(--panel)",
            color: "var(--foreground)",
            borderRadius: isAI ? "0.5rem 0.5rem 0.5rem 0" : "0.5rem 0.5rem 0 0.5rem",
          }}
        >
          {message.text && <p className="text-sm break-words leading-relaxed">{message.text}</p>}
          {message.code && <CodeBlock code={message.code} language={message.language} />}
        </div>
        <div className="flex gap-2 items-center mt-1">
          <p style={{ color: "var(--foreground)" }} className="text-xs">
            {message.timestamp}
          </p>
          <div className="flex gap-1">
            <button onClick={() => onReact(message.id, "👍")} className="text-xs">
              👍
            </button>
            <button onClick={() => onReact(message.id, "👎")} className="text-xs">
              👎
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------
   📬 Chat Window Component
------------------------------------------- */
const ChatWindow = () => {
  const [messages, setMessages] = useState(CHAT_MESSAGES);
  const [input, setInput] = useState("");
  const chatEndRef = useRef(null);

  const scrollToBottom = () => chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  useEffect(() => scrollToBottom(), [messages]);

  const handleSend = () => {
    if (!input.trim()) return;
    const newMessage = {
      id: Date.now(),
      sender: "user",
      text: input,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages([...messages, newMessage]);
    setInput("");
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReact = (id, emoji) => {
    setMessages(messages.map((m) => (m.id === id ? { ...m, reaction: emoji } : m)));
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div
        className="flex-1 p-4 overflow-y-auto space-y-3"
        style={{ backgroundColor: "var(--background)" }}
      >
        {messages.map((msg) => (
          <Message key={msg.id} message={msg} onReact={handleReact} />
        ))}
        <div ref={chatEndRef} />
      </div>

      {/* Ask a Question Area */}
      <div
        className="p-4 border-t flex-shrink-0 flex flex-col gap-2 rounded-t-lg"
        style={{
          backgroundColor: "var(--panel)",
          borderColor: "var(--border)",
        }}
      >
        {/* Quick Actions */}
        <div className="flex items-center gap-2 mb-2 overflow-x-auto">
          {QUICK_ACTIONS.map((action) => (
            <button
              key={action.id}
              onClick={() => setInput(action.text)}
              style={{
                backgroundColor: "var(--panel-2)",
                color: "var(--foreground)",
              }}
              className="px-4 py-2 rounded-lg text-sm hover:brightness-90 transition"
            >
              {action.text}
            </button>
          ))}
        </div>

        {/* Input + Send Button */}
        <div className="relative">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Ask a question..."
            rows={1}
            style={{
              backgroundColor: "var(--input-bg)",
              color: "var(--foreground)",
              borderColor: "var(--border)",
            }}
            className="w-full px-4 py-3 text-sm rounded-lg resize-none border focus:outline-none focus:ring-2 focus:ring-primary transition placeholder:text-gray-400"
          />
          <button
            onClick={handleSend}
            style={{ backgroundColor: "var(--primary)", color: "var(--panel)" }}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-md flex items-center justify-center hover:brightness-90 transition"
          >
            ➤
          </button>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------
   🧭 Forums + Queries
------------------------------------------- */
const statusClasses = {
  resolved: "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-200",
  pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-200",
  "in-progress": "bg-blue-100 text-blue-800 dark:bg-blue-800 dark:text-blue-200",
};

const RecentQueries = () => (
  <div className="h-full flex flex-col p-4 overflow-auto" style={{ backgroundColor: "var(--background)" }}>
    <h3 className="text-lg font-semibold mb-3" style={{ color: "var(--foreground)" }}>
      Recent Queries
    </h3>
    {RECENT_QUERIES.map((query) => (
      <div
        key={query.id}
        className="pb-3 border-b mb-2"
        style={{ borderColor: "var(--border)" }}
      >
        <div className="flex justify-between items-start">
          <div>
            <h4 style={{ color: "var(--foreground)" }} className="font-semibold text-sm line-clamp-2">
              {query.title}
            </h4>
            <p style={{ color: "var(--foreground)" }} className="text-xs">
              {query.course}
            </p>
          </div>
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${statusClasses[query.status] || statusClasses.resolved}`}
          >
            {query.status}
          </span>
        </div>
        <p className="text-xs mt-1" style={{ color: "var(--foreground)" }}>
          {query.time}
        </p>
      </div>
    ))}
  </div>
);

const Forums = () => (
  <div className="h-full flex flex-col p-4 overflow-auto" style={{ backgroundColor: "var(--background)" }}>
    <h3 className="text-lg font-semibold mb-3" style={{ color: "var(--foreground)" }}>
      Community Forums
    </h3>
    {FORUMS_POSTS.map((post) => (
      <div key={post.id} className="pb-3 border-b mb-2" style={{ borderColor: "var(--border)" }}>
        <h4 style={{ color: "var(--foreground)" }} className="font-semibold text-sm line-clamp-2">
          {post.title}
        </h4>
        <div style={{ color: "var(--foreground)" }} className="text-xs">
          {post.author} in <span style={{ color: "var(--primary)" }}>{post.category}</span> · {post.time}
        </div>
      </div>
    ))}
  </div>
);

/* -------------------------------------------
   🧩 Mentor Page Layout
------------------------------------------- */
export default function MentorPage() {
  return (
    <main
      className="flex flex-col h-screen overflow-hidden"
      style={{ backgroundColor: "var(--background)", color: "var(--foreground)" }}
    >
      <Header />
      <div className="flex flex-1 gap-4 p-4 h-full">
        {/* Chat Column */}
        <div className="flex-1 rounded-lg shadow-sm flex flex-col overflow-hidden" style={{ backgroundColor: "var(--panel)" }}>
          <div className="border-b px-4 py-3 flex-shrink-0" style={{ borderColor: "var(--border)" }}>
            <h1 className="text-xl font-bold">AI Mentor Chat</h1>
            <p className="text-sm">Ask questions about your courses or assignments</p>
          </div>
          <ChatWindow />
        </div>

        {/* Right Column: Forums + Queries */}
        <div className="hidden lg:flex lg:flex-col lg:w-96 gap-4 h-full">
          <div className="rounded-lg shadow-sm flex-1 flex flex-col overflow-hidden">
            <Forums />
          </div>
          <div className="rounded-lg shadow-sm flex-1 flex flex-col overflow-hidden">
            <RecentQueries />
          </div>
        </div>
      </div>
    </main>
  );
}
