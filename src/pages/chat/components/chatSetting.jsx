import React from "react";
import ToggleSwitch from "./toggleSwitch";
import useChatStore from "../../../stores/chatStore";
import useSettingsStore from "../../../stores/settingsStore";
import SettingsSuggestIcon from "@mui/icons-material/SettingsSuggest";

const ChatSetting = (props) => {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const { streamable, toggleStreamable } = useChatStore();
  const { darkMode, toggleDarkMode } = useSettingsStore();

  const openModal = () => {
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
  };

  return (
    <>
      <button onClick={openModal} className="px-4 py-2">
        <SettingsSuggestIcon className="w-6 h-6 text-gray-700 cursor-pointer" />
      </button>

      {isModalOpen && (
        <div className="fixed inset-0 bg-[#000000a1] flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 p-6 rounded shadow-lg w-96">
            <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
              Settings
            </h2>
            {/* Add your chat settings form elements here */}
            <div className="flex flex-col">
              <div className="mb-4 flex flex-row justify-between items-center">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  Streamble Response
                </label>
                <ToggleSwitch
                  label=""
                  isOn={streamable}
                  onToggle={toggleStreamable}
                />
              </div>
              <div className="mb-4 flex flex-row justify-between items-center">
                <label className="block text-gray-700 dark:text-gray-300 mb-2">
                  Dark Mode
                </label>
                <ToggleSwitch
                  label=""
                  isOn={darkMode}
                  onToggle={toggleDarkMode}
                />
              </div>
            </div>
            <div className="flex justify-end mt-4">
              <button
                onClick={closeModal}
                className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default ChatSetting;
