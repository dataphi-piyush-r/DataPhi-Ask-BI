import React, { useState, useRef } from "react";
import { useStore } from "zustand";
import useChatStore from "../../../stores/chatStore";

const MessageInput = ({ onSendMessage, isLoading, isStreaming, disabled }) => {
  const [message, setMessage] = useState("");
  const textareaRef = useRef(null);
  const { cancelCurrentRequest } = useChatStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!message.trim() || isLoading || isStreaming || disabled) return;

    onSendMessage(message.trim());
    setMessage("");

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }
  };

  const onAbort = () => {
    // Implement abort logic here
    cancelCurrentRequest();
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInput = (e) => {
    const textarea = e.target;
    setMessage(textarea.value);

    // Auto-resize textarea
    textarea.style.height = "auto";
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + "px";
  };

  const isDisabled = isLoading || isStreaming || disabled || !message.trim();

  return (
<div className="flex flex-col items-center px-6 py-3 bg-white border-t border-gray-200 dark:border-gray-700 dark:bg-gray-800">
      <form
        onSubmit={handleSubmit}
        className="flex  gap-2 items-center sm:w-[900px] w-full"
      >
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={handleInput}
            onKeyDown={handleKeyDown}
            placeholder={
              isStreaming
                ? "AI is responding..."
                : isLoading
                ? "Sending message..."
                : "Type your message..."
            }
            disabled={disabled || isLoading || isStreaming}
className="w-full px-4 py-2 text-gray-800 bg-white border border-gray-300 rounded-2xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none min-h-10 max-h-[120px] disabled:bg-gray-50 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-white dark:border-gray-600 scrollbar-hide overflow-hidden"
            rows={1}
          />
        </div>
        {isLoading || (isStreaming && <button onClick={onAbort}>Stop</button>)}

        <button
          type="submit"
          disabled={isDisabled}
          className={`p-2 rounded-xl transition-all duration-200 ${
            isDisabled
              ? "bg-gray-200 text-gray-400 cursor-not-allowed "
              : "bg-blue-500 text-white hover:bg-blue-600 active:bg-blue-700 shadow-sm hover:shadow-md"
          }`}
        >
          {isLoading || isStreaming ? (
            <svg
              className="w-5 h-5 animate-spin"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
              />
            </svg>
          ) : (
            <svg
              className="w-5 h-5"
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
          )}
        </button>
      </form>

      {/* <div className="flex items-center justify-between px-1 mt-2">
        <span className="text-xs text-gray-400">
          Press Enter to send, Shift+Enter for new line
        </span>
        {message.length > 0 && (
          <span
            className={`text-xs ${
              message.length > 500 ? "text-red-400" : "text-gray-400"
            }`}
          >
            {message.length}/1000
          </span>
        )}
      </div> */}
    </div>
  );
};

export default MessageInput;
