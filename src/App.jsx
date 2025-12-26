import React, { useEffect } from "react";  //  NEW: Added useEffect
import Root from "./containers/root";
import "./App.css";
import useAuthStore from "./stores/authStore";  //  NEW: Import authStore
import useChatStore from "./stores/chatStore";  //  NEW: Import chatStore


function App() {
  //  NEW: Load user's chat data on app initialization
  useEffect(() => {
    const username = useAuthStore.getState().username;
    
    if (username) {

      useChatStore.getState().loadFromLocalStorage();
    }
  }, []); // Run once on mount

  return (
    <div className="App">
      <Root />
    </div>
  );
}


export default App;
