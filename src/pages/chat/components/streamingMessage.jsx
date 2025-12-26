import React from "react";

const StreamingMessage = ({ content }) => {
  if (!content) return null;

  return (
    <div className="flex justify-start mb-4">
      <div className="flex max-w-xs lg:max-w-md">
        {/* Avatar */}
        <div className="mr-3 shrink-0">
          <div className="flex items-center justify-center w-8 h-8 text-gray-600 bg-gray-100 rounded-full">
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
                d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
              />
            </svg>
          </div>
        </div>

        {/* Message Content */}
        <div className="flex flex-col items-start">
          <div className="px-4 py-2 text-gray-800 bg-white border shadow-sm rounded-2xl rounded-bl-md">
            <div className="text-sm whitespace-pre-wrap wrap-break-word">
              {content}
              <span className="inline-block w-2 h-4 ml-1 bg-gray-400 animate-pulse"></span>
            </div>
          </div>

          {/* Timestamp */}
          <div className="flex items-center gap-1 px-1 mt-1">
            <span className="text-xs text-gray-400">typing...</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StreamingMessage;
