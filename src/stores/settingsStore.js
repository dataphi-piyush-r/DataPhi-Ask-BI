
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useSettingsStore = create(
  persist(
    (set, get) => ({
      darkMode: false,
      toggleDarkMode: () => {
        const currentMode = get().darkMode;
        const newMode = !currentMode;
        set({ darkMode: newMode });
        setTimeout(() => {
          document.documentElement.classList.toggle("dark", newMode);
        }, 0);
      },
      
      // NEW: UI mode preference
      uiMode: 'collapsible', // NEW - 'collapsible' | 'tab'
      setUIMode: (mode) => set({ uiMode: mode }), // NEW
    }),
    {
      name: "settings-storage",
      partialize: (state) => ({ 
        darkMode: state.darkMode,
        uiMode: state.uiMode, // NEW - persist UI mode
      }),
      onRehydrateStorage: (storeApi) => (persistedState) => {
        if (persistedState && typeof persistedState.darkMode === "boolean") {
          document.documentElement.classList.toggle(
            "dark",
            persistedState.darkMode
          );
          storeApi.setState({ darkMode: persistedState.darkMode }, true);
        }
        // NEW: Restore UI mode preference
        if (persistedState && persistedState.uiMode) {
          storeApi.setState({ uiMode: persistedState.uiMode }, true);
        }
      },
    }
  )
);

export default useSettingsStore;
