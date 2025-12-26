import React from "react";
import {
  createBrowserRouter,
  BrowserRouter,
  Route,
  Routes,
  Navigate,
} from "react-router";
import { RouterProvider } from "react-router/dom";
import Chat from "../pages/chat/index.jsx";
import Login from "../pages/login/index.jsx";
import SidebarLayout from "../layout/sidebarlayout.jsx";
import useAuthStore from "../stores/authStore.js";

const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

const Root = ({ children }) => {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            <ProtectedRoute>
              <SidebarLayout>
                <Chat />
              </SidebarLayout>
            </ProtectedRoute>
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
    </BrowserRouter>
  );
};

export default Root;
