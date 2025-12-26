import React, { useState, useEffect } from "react";
import useChatStore from "../../stores/chatStore";
import ChatHeader from "./components/chatHeader";
import ChatContainer from "./components/chatContainer";

import MessageInput from "./components/messageInput";

const Chat = () => {
  const [isConnected, setIsConnected] = useState(true);

  const {
    messages,
    isLoading,
    isStreaming,
    currentStreamingMessage,
    error,
    sendMessage,
    clearMessages,
  } = useChatStore();


  const handleSendMessage = async (content) => {
    await sendMessage(content);
  };

  const handleClearChat = () => {
    if (window.confirm("Are you sure you want to clear all messages?")) {
      clearMessages();
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <ChatHeader
        onClearChat={handleClearChat}
        isConnected={isConnected}
        messageCount={messages.length}
      />

      {/* Chat Container */}
<ChatContainer
  messages={messages}
  streamingMessage={currentStreamingMessage}
  isLoading={isLoading}
  sendMessage={sendMessage}
  handleSendMessage={handleSendMessage} // NEW: Pass handler for follow-up clicks
  error={error}
/>


      {/* Message Input - only show after first message */} {/* NEW */}
{messages.length > 0 && ( /* NEW */
  <div className="px-4 mb-4"> {/* NEW: Wrapper with bottom margin and padding */}
    <MessageInput
      onSendMessage={handleSendMessage}
      isLoading={isLoading}
      isStreaming={isStreaming}
      disabled={!isConnected}
    />
  </div>
)}


      {/* Connection status overlay */}
      {!isConnected && (
        <div className="absolute z-10 px-4 py-2 text-sm text-red-700 bg-red-100 border border-red-300 rounded-lg top-16 left-4 right-4">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span>Connection lost. Trying to reconnect...</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default Chat;
