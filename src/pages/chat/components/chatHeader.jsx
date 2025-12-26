import React from "react";
import useSidebarStore from "../../../stores/sidebarStore";
import MenuIcon from "@mui/icons-material/Menu";
import dataphaiLogo from "../../../assets/images/PhiLogo.png";
import sadafcoLogo from "../../../assets/images/SadafcoLogo.png";

const ChatHeader = ({ onClearChat, messageCount = 0, isConnected = true }) => {
  const { isSidebarOpen, setIsSidebarOpen } = useSidebarStore();

  return (
<div className="sticky top-0 z-50 flex flex-row items-center justify-between px-4 pt-2 pb-2 bg-transparent">
      
      
            {/* LEFT: DataPhi Logo Only */}
      <div className="flex items-center">
        <div className="flex items-center justify-center w-8 h-8 overflow-hidden rounded-lg shrink-0">
          <img 
            src={dataphaiLogo} 
            alt="DataPhAI" 
            className="object-contain w-full h-full"
          />
        </div>
      </div>


      {/* CENTER: "Ask BI" Text */}
      <div className="absolute transform -translate-x-1/2 left-1/2">
        <h1 className="text-base font-medium text-gray-800 dark:text-gray-200">
          Ask BI
        </h1>
      </div>

      {/* RIGHT: Sadafco Logo */}
      <div className="flex items-center">
        <div className="flex items-center justify-center w-16 h-16 overflow-hidden rounded-lg shrink-0">
          <img 
            src={sadafcoLogo} 
            alt="Sadafco" 
            className="object-contain w-full h-full"
          />
        </div>
      </div>
    </div>
  );
};

export default ChatHeader;
