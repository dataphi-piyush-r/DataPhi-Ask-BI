import { create } from "zustand";

const useSidebarStore = create((set) => ({
  isSidebarOpen: window.innerWidth >= 768,
  setIsSidebarOpen: () =>
    set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),
}));

export default useSidebarStore;
