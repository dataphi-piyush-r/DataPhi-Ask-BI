import React, { useState, useRef } from "react";
import CloseIcon from "@mui/icons-material/Close";
import EditIcon from "@mui/icons-material/Edit";
import CheckIcon from "@mui/icons-material/Check";

import useChatStore from "../../../../stores/chatStore";
import useAuthStore from "../../../../stores/authStore";  //  NEW
import useSettingsStore from "../../../../stores/settingsStore"; // NEW
import UIPreviewCard from "../../../../components/UIPreviewCard"; // NEW




// Streamable Response Toggle Component
/* const StreamableResponseToggle = () => {
  const { streamable, toggleStreamable } = useChatStore();


  return (
    <div className="flex items-center justify-between p-3 border border-gray-700 rounded">
      <label className="font-bold text-gray-300">Streamable Response</label>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          checked={streamable}
          onChange={toggleStreamable}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
      </label>
    </div>
  );
}; */


// Profile Tab Component



const ProfileTab = () => {
  const [isEditingName, setIsEditingName] = useState(false);
  
  //  Read all auth data from store
  const authUsername = useAuthStore((state) => state.username) || "Guest";
  const authRole = useAuthStore((state) => state.role) || "user";


  const authLevel = useAuthStore((state) => state.level) ?? 1;


  
  const [username, setUsername] = useState(authUsername);
  const [tempUsername, setTempUsername] = useState(username);


  const [avatarPreview, setAvatarPreview] = useState(null);


  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
        // TODO: Wire to authStore

      };
      reader.readAsDataURL(file);
    }
  };


  const handleSaveName = () => {
    if (tempUsername.trim().length === 0) return;
    setUsername(tempUsername);
    setIsEditingName(false);
    // TODO: Wire to authStore

  };


  return (
    <div className="flex flex-col items-center">
      {/* Avatar Section */}
      <div className="relative mb-6 group">
        <input
          type="file"
          accept="image/*"
          onChange={handleAvatarChange}
          className="hidden"
          id="avatar-upload"
        />
        <label
          htmlFor="avatar-upload"
          className="relative block w-24 h-24 cursor-pointer"
        >
          {/* Avatar */}
          <div className="flex items-center justify-center w-24 h-24 overflow-hidden text-3xl font-bold text-white bg-gray-600 rounded-full ring-2 ring-gray-500">
            {avatarPreview ? (
              <img
                src={avatarPreview}
                alt="Avatar"
                className="object-cover w-full h-full"
              />
            ) : (
              username.charAt(0).toUpperCase()
            )}
          </div>
          {/* Hover overlay */}
          <div className="absolute inset-0 flex items-center justify-center transition-opacity bg-gray-900 rounded-full opacity-0 bg-opacity-70 group-hover:opacity-100">
            <EditIcon className="text-white" />
          </div>
        </label>
      </div>


      {/* Username Section */}
      <div className="w-full max-w-sm">
        {!isEditingName ? (
          <div className="flex items-center justify-center gap-2 text-xl">
            <span className="font-semibold text-gray-900">{username}</span>
            <button
              onClick={() => {
                setTempUsername(username);
                setIsEditingName(true);
              }}
              className="p-1 rounded hover:bg-gray-100"
              title="Edit name"
            >
              <EditIcon fontSize="small" className="text-gray-400" />
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2">
            <input
              type="text"
              value={tempUsername}
              onChange={(e) => setTempUsername(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleSaveName()}
              className="px-3 py-2 text-gray-800 border border-gray-300 rounded bg-gray-50 focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter username"
              autoFocus
            />
            <button
              onClick={handleSaveName}
              className="p-2 text-white bg-blue-600 rounded hover:bg-blue-500"
            >
              <CheckIcon fontSize="small" />
            </button>
          </div>
        )}
      </div>


{/* Authentication Status (from multi-chatbot reference) */}
<div className="w-full max-w-md p-4 mt-6 border border-green-200 rounded bg-green-50">
  <p className="font-semibold text-green-700">
    Authenticated as {authUsername}
  </p>
  <p className="mt-1 text-sm text-gray-600">
    Role: {authRole} (Level {authLevel})
  </p>
</div>


    </div>
  );
};


export const SettingsModal = ({ isOpen, onClose }) => {
  const [activeTab, setActiveTab] = useState("settings");
  const [showExportMenu, setShowExportMenu] = useState(false); // NEW
  const [localStreaming, setLocalStreaming] = useState(false); // NEW: UI-only streaming toggle
  const fileInputRef = useRef(null); // New
  const { clearAllChats, exportChatsAsJson, exportChatsAsText } =
    useChatStore(); // New

const { darkMode, toggleDarkMode, uiMode, setUIMode } = useSettingsStore(); // NEW: add uiMode, setUIMode

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: "rgba(0, 0, 0, 0.4)",
        backdropFilter: "blur(8px)",
        WebkitBackdropFilter: "blur(8px)",
      }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-lg shadow-2xl max-h-[90vh]"
        style={{
          backgroundColor: "#FFFFFF",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with tabs */}
        <div className="flex items-center p-4 border-b border-gray-200">
          <button
            onClick={() => setActiveTab("settings")}
            className={`px-4 py-2 transition ${
              activeTab === "settings"
                ? "border-b-2 border-blue-500 text-gray-900 font-semibold"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Settings
          </button>


          <button
            onClick={() => setActiveTab("profile")}
            className={`px-4 py-2 transition ${
              activeTab === "profile"
                ? "border-b-2 border-blue-500 text-gray-900 font-semibold"
                : "text-gray-600 hover:text-gray-900"
            }`}
          >
            Profile
          </button>

{/* NEW: Customization tab */}
<button
  onClick={() => setActiveTab("customization")}
  className={`px-4 py-2 transition ${
    activeTab === "customization"
      ? "border-b-2 border-blue-500 text-gray-900 font-semibold"
      : "text-gray-600 hover:text-gray-900"
  }`}
>
  Customization
</button>


          <button
            onClick={onClose}
            className="p-1 ml-auto text-gray-700 rounded hover:bg-gray-100"
          >
            <CloseIcon />
          </button>
        </div>


        {/* Content */}


        <div className="p-6 overflow-y-auto max-h-[70vh]">
          {activeTab === "settings" && (
            <div className="space-y-4">
              {/* Clear all chats */}
              <div className="flex items-center justify-between p-3 border border-gray-200 rounded bg-gray-50">
                <span className="font-bold text-gray-700">Clear all chats</span>
                <button
                  type="button"
                  className="px-3 py-1 text-white bg-red-700 rounded hover:bg-red-600"
                  onClick={() => {
                    if (
                      confirm("This will delete all your chats. Are you sure?")
                    ) {
                      clearAllChats();
                    }
                  }}
                >
                  Clear
                </button>
              </div>


              {/* Send chat history */}
              {/*     <div className="flex items-center justify-between p-3 border border-gray-700 rounded">
      <label className="font-bold text-gray-300">Send chat history</label>
      <label className="relative inline-flex items-center cursor-pointer">
        <input
          type="checkbox"
          defaultChecked={false}
          className="sr-only peer"
        />
        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 dark:peer-focus:ring-blue-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-blue-600"></div>
      </label>
    </div> */}


              <input type="file" ref={fileInputRef} className="hidden" />


              {/* Import & Export */}


              <div className="relative flex items-center justify-between p-3 border border-gray-200 rounded bg-gray-50">
                <span className="font-bold text-gray-700">
                  Import & Export Chats
                </span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    className="px-3 py-1 text-white bg-blue-600 rounded hover:bg-blue-700"
                    onClick={() => {
                      fileInputRef.current?.click();
                    }}
                  >
                    Import
                  </button>


                  <div className="relative">
                    <button
                      type="button"
                      className="px-3 py-1 text-white bg-red-700 rounded hover:bg-red-600"
                      onClick={() => setShowExportMenu((v) => !v)}
                    >
                      Export
                    </button>


                    {showExportMenu && (
                      <div className="absolute right-0 z-10 w-32 mt-1 text-xs bg-white border border-gray-200 rounded-md shadow-md">
                        <button
                          type="button"
                          className="w-full px-2 py-1.5 text-left text-gray-700 hover:bg-gray-100"
                          onClick={() => {
                            exportChatsAsJson();
                            setShowExportMenu(false);
                          }}
                        >
                          Export as Json
                        </button>
                        <button
                          type="button"
                          className="w-full px-2 py-1.5 text-left text-gray-700 hover:bg-gray-100"
                          onClick={() => {
                            exportChatsAsText();
                            setShowExportMenu(false);
                          }}
                        >
                          Export as Text
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
              {/* Appearance & Behavior */} {/* NEW */}
              <div className="p-3 mt-2 border border-gray-200 rounded bg-gray-50"> {/* NEW */}
                <h3 className="mb-3 text-sm font-bold text-gray-700">Appearance &amp; Behavior</h3> {/* NEW */}

                {/* Dark mode toggle */} {/* NEW */}
                <div className="flex items-center justify-between py-2"> {/* NEW */}
                  <div>
                    <p className="text-sm font-medium text-gray-800">Dark mode</p> {/* NEW */}
                    <p className="text-xs text-gray-500">
                      Switch between light and dark themes.
                    </p> {/* NEW */}
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer"> {/* NEW */}
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={darkMode}
                      onChange={toggleDarkMode}
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div> {/* NEW */}
                  </label>
                </div>

                <hr className="my-2 border-gray-200" /> {/* NEW */}

                {/* Streaming responses toggle (UI only for now) */} {/* NEW */}
                <div className="flex items-center justify-between py-2"> {/* NEW */}
                  <div>
                    <p className="text-sm font-medium text-gray-800">
                      Streaming responses
                    </p> {/* NEW */}
                    <p className="text-xs text-gray-500">
                      Enable token-by-token streaming when available.
                    </p> {/* NEW */}
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer"> {/* NEW */}
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={localStreaming} // NEW: local state only
                      onChange={() => setLocalStreaming((v) => !v)} // NEW: UI-only toggle
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div> {/* NEW */}
                  </label>
                </div>
              </div>


              
            </div>
          )}


          {activeTab === "profile" && <ProfileTab />}

          {/* NEW: Customization tab content */}
{activeTab === "customization" && (
  <div className="space-y-4">
    <div>
      <h3 className="mb-3 text-sm font-bold text-gray-700">
        Choose Your Layout Style
      </h3>
      <p className="mb-4 text-xs text-gray-600">
        Select how you want to view analysis results. Your preference will apply to all messages instantly.
      </p>
    </div>

    {/* Preview cards */}
    <div className="grid grid-cols-2 gap-4">
      <UIPreviewCard
        mode="collapsible"
        isSelected={uiMode === "collapsible"}
        onClick={() => {
          setUIMode("collapsible");
          // NEW: Add smooth transition effect
          setTimeout(() => onClose(), 150);
        }}
      />
      
      <UIPreviewCard
        mode="tab"
        isSelected={uiMode === "tab"}
        onClick={() => {
          setUIMode("tab");
          // NEW: Add smooth transition effect
          setTimeout(() => onClose(), 150);
        }}
      />
    </div>

    {/* Info footer */}
    <div className="p-3 mt-4 border border-blue-200 rounded-lg bg-blue-50 dark:bg-blue-900/20 dark:border-blue-700">
      <p className="text-xs text-gray-700 dark:text-gray-300">
        💡 <strong>Tip:</strong> Switch between layouts anytime. Your chat history will instantly adapt to the selected style.
      </p>
    </div>
  </div>
)}

        </div>
      </div>
    </div>
  );
};


export default SettingsModal;
