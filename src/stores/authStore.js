import { create } from "zustand";
import { persist } from "zustand/middleware";
import { APIURL } from "../settings";

// login API call
const loginApi = async (username, password) => {
  try {
    let requestBody = {
      username: username,
      password: password,
      database: "sadafco", // chanded to sadafco from hotel
    };
    let response = await fetch(`${APIURL}/api/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(requestBody),
    });
    if (response.ok) {
      let data = await response.json();
      localStorage.setItem("token", data?.access_token);
      return { success: true, data: data };
    } else {
      return { success: false, error: "Invalid credentials" };
    }
  } catch (error) {
    return { success: false, error: error.message };
  }
};

export const useAuthStore = create(
  persist(
    (set, get) => ({  //  CHANGED: Added 'get' parameter
      
      isAuthenticated: false,
      username: null,  //  NEW
      role: null,      //  NEW
      level: null,     //  NEW
      database: null,  //  NEW: Store selected database (ekfc, hotel, or null)
      setAuthenticated: (authStatus) => set({ isAuthenticated: authStatus }),

login: async (username, password, database = null) => {  //  NEW: Accept database parameter
  const result = await loginApi(username, password);
  if (result.success) {
    const apiData = result.data || {};
    const userData = apiData.user || apiData;
    

    
    set({ 
      isAuthenticated: true,
      username: userData.username || username,
      role: userData.role || null,
      level: userData.level ?? null,
      database: database || null  //  NEW: Store database selection
    });
  }
  return result;
},

logout: () => {
  const { username, database } = get();  //  NEW: Get database for logging
  

  
  // Clear chat data before logging out
  import('./chatStore').then((module) => {
    const chatStore = module.default;
    chatStore.getState().clearUserData();
  });
  
  localStorage.removeItem("token");
  localStorage.removeItem("settings-storage");
  localStorage.removeItem("auth-storage");
  
  set({ 
    isAuthenticated: false,
    username: null,
    role: null,
    level: null,
    database: null  //  NEW: Clear database on logout
  });
},



    }),


{
  name: "auth-storage",
  partialize: (state) => ({ 
    isAuthenticated: state.isAuthenticated,
    username: state.username,
    role: state.role,
    level: state.level,
    database: state.database  //  NEW: Persist database selection across sessions
  }),
}

  )
);

export default useAuthStore;
