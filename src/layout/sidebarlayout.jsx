import React from "react";
import useChatStore from "../stores/chatStore";
import DeleteIcon from "@mui/icons-material/Delete";

import copilotTokens from "../config/copilotDesignTokens"; // NEW

import MoreHorizIcon from "@mui/icons-material/MoreHoriz";
import SettingsOutlinedIcon from "@mui/icons-material/SettingsOutlined";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";

import MenuIcon from "@mui/icons-material/Menu";
import CloseIcon from "@mui/icons-material/Close";

import SettingsModal from "../pages/chat/components/modals/SettingsModal";
import SystemMessageModal from "../pages/chat/components/modals/SystemMessageModal";

import useSidebarStore from "../stores/sidebarStore";
import useAuthStore from "../stores/authStore.js";

import { useState } from "react";

export const SidebarLayout = ({ children }) => {
  const { isSidebarOpen, setIsSidebarOpen } = useSidebarStore();

  const { chatHistory, createNewChat, loadChat, deleteChat, currentChatId } =
    useChatStore();

  // Model selection and menu state
  const modalsList = [
    "claude-3.7-sonnet",
    "gpt-3.5-turbo",
    "gpt-3.5-turbo-1106",
    "gpt-3.5-turbo-16k-0613",
    "gpt-3.5-turbo-16k",
    "gpt-3.5-turbo-0613",
    "gpt-4",
    "gpt-4-0613",
    "gpt-4-0314",
    "gpt-4-1106-preview",
    "dall-e-3",
    "dall-e-2",
  ];

  const [selectedModel, setSelectedModel] = useState("claude-3.7-sonnet");
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isCustomInstructionsOpen, setIsCustomInstructionsOpen] =
    useState(false);

  // Get username from auth store (or use default)

  const username = useAuthStore((state) => state.username) || "Guest";

  // Handle window resize to automatically close/open sidebar
  React.useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsSidebarOpen(true);
      } else {
        setIsSidebarOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
  window.toggleSidebar = toggleSidebar;

  const handleNewChat = () => {
    createNewChat();
    // Sidebar stays open - user can create multiple chats
  };

  const handleLoadChat = (chatId) => {
    loadChat(chatId);
    // Sidebar stays open - user can browse multiple chats
  };

  const handleDeleteChat = (chatId) => {
    deleteChat(chatId);
  };
  const sidebarContent = (
    <>
      <div className="flex items-center justify-between w-full">
        {/* changes made below from 45-51*/}
        <button
          onClick={handleNewChat}
          className="flex items-center justify-center flex-1 w-full gap-2 p-2 mt-4 text-gray-800 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-100"
        >
          <span className="text-xl">+</span>
          <span>New Chat</span>
        </button>

        <button className="self-end p-3 bg-transparent" onClick={toggleSidebar}>
          <CloseIcon
            className="text-gray-500 transition-colors hover:text-gray-800"
            fontSize="small"
          />
        </button>
      </div>
      <p className="my-4 text-sm font-semibold text-gray-700">Chat History</p>
      <div className="w-full h-px mb-4 bg-gray-300" />
      {/* NEW: Scrollable wrapper for chat history */}
      <div className="flex-1 pr-1 overflow-y-auto">
        {" "}
        {/* NEW: Added wrapper with scroll */}
        <ul className="space-y-1">
          {" "}
          {/* NEW: Added space-y-1 for better spacing */}
          {chatHistory.map((chat) => (
            <li
              onClick={() => handleLoadChat(chat.id)}
              key={chat.id}
              className={`py-2 border-b border-gray-200 cursor-pointer w-full hover:bg-gray-200 px-2 flex justify-between items-center text-sm rounded ${
                currentChatId === chat.id ? "bg-gray-200 font-medium" : ""
              }`}
            >
              {chat.title}

              <button
                onClick={(e) => {
                  e.stopPropagation(); // NEW: Prevent triggering parent onClick (loadChat)
                  handleDeleteChat(chat.id);
                }}
                className="ml-2 text-gray-500 hover:text-red-600"
              >
                <DeleteIcon />
              </button>
            </li>
          ))}
        </ul>
      </div>{" "}
      {/* NEW: Close wrapper */}
      {/* logout button at bottom */}
      {/* Footer section with model selector and user menu */}
      <div className="pt-2 mt-auto border-t border-gray-300">
        {/* Model selector dropdown */}

        <div className="mb-2">
          {" "}
          {/* NEW: Remove conditional hiding completely */}
          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="w-full p-2.5 bg-white border border-gray-300 text-gray-800 rounded text-sm focus:ring-blue-500 focus:border-blue-500"
            style={{ visibility: isMenuOpen ? "hidden" : "visible" }} // NEW: Use inline style instead
          >
            {modalsList.map((model) => (
              <option value={model} key={model}>
                {model}
              </option>
            ))}
          </select>
        </div>

        {/* User section with menu */}
        <div className="relative">
          <button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="flex items-center w-full px-2 py-2 transition border border-transparent rounded bg-gray-50 hover:bg-blue-50 hover:border-blue-100"
          >
            <div className="flex items-center justify-center w-10 h-10 font-bold text-white bg-blue-500 rounded-full shrink-0">
              {" "}
              {/* NEW: Added shrink-0 */}
              {username.charAt(0).toUpperCase()}
            </div>
            <span className="flex-1 p-2 text-sm text-left text-gray-800">
              {username}
            </span>{" "}
            {/* NEW: Added flex-1 text-left */}
            <span className="ml-auto text-gray-500 shrink-0">
              {" "}
              {/* NEW: Added shrink-0 */}
              <MoreHorizIcon />
            </span>
          </button>

          {/* Dropdown menu */}

          {isMenuOpen && (
            <div className="absolute left-0 right-0 mx-2 mb-2 text-gray-800 bg-white border border-gray-200 rounded-md shadow-lg bottom-full">
              <button
                className="flex items-center w-full gap-2 p-2 text-sm text-left text-gray-800 hover:bg-gray-100"
                onClick={() => {
                  setIsCustomInstructionsOpen(true);
                  setIsMenuOpen(false);
                }}
              >
                <ChatBubbleOutlineIcon
                  fontSize="small"
                  className="text-gray-700"
                />
                <span>Custom instructions</span>
              </button>
              <button
                className="flex items-center w-full gap-2 p-2 text-sm text-left hover:bg-gray-100"
                onClick={() => {
                  setIsSettingsOpen(true);
                  setIsMenuOpen(false);
                }}
              >
                <SettingsOutlinedIcon fontSize="small" />
                <span>Settings</span>
              </button>
              <div className="h-px mx-2 bg-gray-200"></div>{" "}
              {/* Logout option */}
              <button
                className="flex items-center w-full gap-2 p-2 text-sm text-left text-red-600 hover:bg-gray-100"
                onClick={() => {
                  useAuthStore.getState().logout();
                }}
              >
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </>
  );

  return (
    <div className="flex h-screen">
      {/* Backdrop - Nearly invisible but clickable to close */}
      {isSidebarOpen && (
        <div
          onClick={(e) => {
            setIsSidebarOpen(false);
          }}
          className="fixed inset-0 bg-transparent cursor-default z-9998 md:bg-black/5" // NEW: Transparent mobile, barely visible desktop
        />
      )}

      {/* Desktop Sidebar */}
      <div
        className={`${
          isSidebarOpen ? "w-64" : "w-16"
        } bg-gray-100 text-gray-800 transition-all duration-300 hidden md:block relative z-9999`} // NEW: Added z-[9999] to stay above backdrop
      >
        <div className="flex flex-col items-stretch justify-start h-full p-4">
          <button
            className={`bg-gray-100 hover:bg-blue-50 p-2 self-end rounded transition ${
              isSidebarOpen ? "hidden" : "visible"
            }`}
            onClick={toggleSidebar}
          >
            <MenuIcon style={{ color: "#4B5563" }} />
          </button>

          {isSidebarOpen && sidebarContent}
        </div>
      </div>

      {/* Mobile Sidebar */}
      <div
        className={`fixed top-0 bottom-0 left-0 z-9999 flex flex-col items-start justify-start p-4 text-gray-800 bg-gray-100 shadow-2xl w-60 md:hidden transition-transform duration-300 ${
          isSidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {sidebarContent}
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto bg-[#F5F5F5] dark:bg-gray-800">
        {" "}
        {children}
      </div>

      {/* Modal placeholders - placed outside sidebar so they appear once globally */}

      {/* Real modal components */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <SystemMessageModal
        isOpen={isCustomInstructionsOpen}
        onClose={() => setIsCustomInstructionsOpen(false)}
      />
    </div>
  );
};

export default SidebarLayout;
