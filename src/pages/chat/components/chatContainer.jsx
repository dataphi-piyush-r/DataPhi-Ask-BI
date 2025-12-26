import React, { useEffect, useRef } from "react";
import MessageBubble from "./messageBubble";
import StreamingMessage from "./streamingMessage";
import useChatStore from "../../../stores/chatStore";
import useAuthStore from "../../../stores/authStore"; //  NEW
import { getDatabaseConfig } from "../../../config/databaseConfig"; //  NEW
import EmptyState from "./EmptyState"; //  NEW: Import extracted component

//  REMOVED: Questions array (now in config)
//  REMOVED: QuestionCard component (now in EmptyState.jsx)
//  REMOVED: Inline EmptyState function (now imported from EmptyState.jsx)

const ChatContainer = ({ messages, streamingMessage, isLoading, error, handleSendMessage }) => { // NEW: Accept handler
  const messagesEndRef = useRef(null);
  const containerRef = useRef(null);

  //  NEW: Get current database selection
  const database = useAuthStore((state) => state.database);

  //  NEW: Get configuration for selected database
  const config = getDatabaseConfig(database);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {

  });

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  //  NEW: Log when database changes
  useEffect(() => {

  }, [database]);

  //  Loading Indicator Component (unchanged)
  const LoadingIndicator = () => (
    <div className="flex justify-start mb-4">
      <div className="flex items-center gap-3">
        <div className="flex items-center justify-center w-8 h-8 bg-gray-100 rounded-full dark:bg-gray-800">
          <div className="w-4 h-4 border-2 border-blue-500 rounded-full border-t-transparent animate-spin"></div>
        </div>
        <div className="flex gap-1">
          <div
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: "0ms" }}
          ></div>
          <div
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: "150ms" }}
          ></div>
          <div
            className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"
            style={{ animationDelay: "300ms" }}
          ></div>
        </div>
      </div>
    </div>
  );

  //  Error Message Component (unchanged)
  const ErrorMessage = () => (
    <div className="flex justify-center my-4">
      <div className="max-w-md px-4 py-2 text-sm text-center text-red-700 border border-red-200 rounded-lg bg-red-50 dark:bg-red-900/20 dark:border-red-800 dark:text-red-300">
        <p className="font-medium">Something went wrong</p>
        <p className="mt-1">{error}</p>
      </div>
    </div>
  );

return (
  <div
    ref={containerRef}
    className="flex-1 h-0 p-4 overflow-y-auto bg-linear-to-b from-gray-50 to-white dark:from-gray-900 dark:to-gray-800" // NEW: Added h-0 to enable flex scrolling
  >
      {messages.length === 0 && !isLoading && !streamingMessage ? (
        <div className="flex justify-center h-full pt-24 md:pt-32">
          <div className="w-full max-w-3xl">
            <EmptyState config={config} />
          </div>
        </div>
      ) : (
        <div className="w-full mx-auto space-y-1 md:max-w-5xl">
          {/* Regular messages */}
{messages.map((message) => (
  <MessageBubble 
    key={message.id} 
    message={message} 
    handleSendMessage={handleSendMessage} // NEW: Pass handler to each bubble
  />
))}


          {/* Loading indicator */}
          {isLoading && !streamingMessage && <LoadingIndicator />}

          {/* Streaming message */}
          {streamingMessage && <StreamingMessage content={streamingMessage} />}

          {/* Error message */}
          {error && <ErrorMessage />}

          {/* Scroll anchor */}
          <div ref={messagesEndRef} />
        </div>
      )}
    </div>
  );
};

export default ChatContainer;
