import React, { useState } from "react";
import CloseIcon from "@mui/icons-material/Close";


export const SystemMessageModal = ({ isOpen, onClose }) => {
  const [systemMessage, setSystemMessage] = useState("");
  const [useForAllChats, setUseForAllChats] = useState(false);


  if (!isOpen) return null;


  const handleSave = () => {
    // TODO: Wire to store later

    onClose();
  };


  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)'
      }}
      onClick={onClose}
    >
      <div 
        className="w-full max-w-lg p-6 rounded-lg shadow-2xl"
        style={{
          backgroundColor: '#FFFFFF',
          backdropFilter: 'blur(12px)',
          WebkitBackdropFilter: 'blur(12px)'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-900">System Message</h2>
          <button onClick={onClose} className="p-1 text-gray-700 rounded hover:bg-gray-100">
            <CloseIcon />
          </button>
        </div>


        {/* Textarea */}
        <textarea
          placeholder="Your system message here"
          value={systemMessage}
          onChange={(e) => setSystemMessage(e.target.value)}
          className="w-full h-32 p-3 text-gray-800 border border-gray-300 rounded resize-none bg-gray-50 focus:outline-none focus:border-blue-500"
        />


        {/* Footer */}
        <div className="flex items-center justify-between mt-4">
          <label className="flex items-center text-gray-700 cursor-pointer">
            <input 
              type="checkbox" 
              checked={useForAllChats}
              onChange={(e) => setUseForAllChats(e.target.checked)}
              className="w-4 h-4 mr-2 cursor-pointer" 
            />
            <span>Use for all chats</span>
          </label>
          <div className="flex gap-2">
            <button 
              onClick={onClose}
              className="px-4 py-2 text-gray-800 bg-gray-200 rounded hover:bg-gray-300"
            >
              Cancel
            </button>
            <button 
              onClick={handleSave}
              className="px-4 py-2 text-white bg-blue-600 rounded hover:bg-blue-700"
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};


export default SystemMessageModal;
