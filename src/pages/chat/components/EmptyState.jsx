// src/pages/chat/components/EmptyState.jsx
//  Copilot-style empty state with big centered input
//  Uses chat store's sendMessage so backend behavior stays identical

import React, { useState } from "react"; // NEW: useState added
import useChatStore from "../../../stores/chatStore";

/**
 * EmptyState Component
 * Shown when there are no messages in the current chat.
 * Renders a Copilot-like landing with a big centered input.
 */
const EmptyState = ({ config }) => {
  const { sendMessage, isLoading } = useChatStore(); // NEW
  const [inputValue, setInputValue] = useState(""); // NEW

  // OPTIONAL: Keep defensive check but simplify the UI if config is missing
  if (!config) {

  }

  const handleSubmit = async (e) => { // NEW
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed || isLoading) return;

    await sendMessage(trimmed); // NEW: same pipeline as bottom input
    setInputValue(""); // NEW: clear after send
  };

  const handleKeyDown = (e) => { // NEW
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
<div className="flex items-start justify-center flex-1 px-4 pt-20 pb-8"> 
  <div className="w-full max-w-4xl text-center">
        {/* Heading */}
        <h1
          className="mb-10 text-[40px] font-semibold text-gray-900"
          style={{
            fontFamily:
              '"Segoe UI", -apple-system, BlinkMacSystemFont, "Roboto", "Helvetica Neue", Arial, system-ui, sans-serif',
          }}
        >
          Welcome, how can I help?
        </h1>

        {/* Big centered input card */}
        <form onSubmit={handleSubmit}>
          <div className="flex items-center w-full gap-4 px-6 py-4 bg-white border border-gray-200 shadow-sm rounded-4xl">
            {/* Input area */} {/* NEW */}
            <textarea
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask anything about your data…" /* NEW */
              rows={1}
              className="flex-1 resize-none border-none outline-none text-[15px] text-gray-900 placeholder:text-gray-500 bg-transparent"
              style={{
                fontFamily:
                  '"Segoe UI", -apple-system, BlinkMacSystemFont, "Roboto", "Helvetica Neue", Arial, system-ui, sans-serif',
              }}
            />

            {/* Right icon placeholder (mic/send icon spot) */}
            <button
              type="submit"
              disabled={!inputValue.trim() || isLoading}
              className={`flex items-center justify-center w-9 h-9 rounded-full border ${
                !inputValue.trim() || isLoading
                  ? "border-gray-200 text-gray-300 cursor-not-allowed"
                  : "border-gray-300 text-gray-600 hover:bg-gray-100"
              }`}
              aria-label="Send message"
            >
              {/* Simple send icon */}
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"
                />
              </svg>
            </button>
          </div>
        </form>

        {/* NOTE: Suggestion chips can be added below later */}
      </div>
    </div>
  );
};

export default EmptyState;
