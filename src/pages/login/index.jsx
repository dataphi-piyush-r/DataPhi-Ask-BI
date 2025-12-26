import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../../stores/authStore.js";
import datphAIcon from "../../assets/images/PhiLogo.jpg";
//import datphAIcon from "../../assets/images/PhiLogo.png";

import useChatStore from "../../stores/chatStore";
import SecurityIcon from "@mui/icons-material/Security";
import BarChartIcon from "@mui/icons-material/BarChart";
import SmartToyIcon from "@mui/icons-material/SmartToy";
import LockIcon from "@mui/icons-material/Lock";
import StorageIcon from "@mui/icons-material/Storage";
import PersonIcon from "@mui/icons-material/Person";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import InfoIcon from "@mui/icons-material/Info";
import LoginIcon from "@mui/icons-material/Login";

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [database, setDatabase] = useState("");
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState({});
  const startNewChatOnLogin = useChatStore(
    (state) => state.startNewChatOnLogin
  );

  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const navigate = useNavigate();
  const { login } = useAuthStore();

  const validate = () => {
    const errs = {};
    //  CHANGED: Database is now optional (removed required validation)
    // User can login without selecting database → will see default UI
    if (!username || !username.trim()) errs.username = "Username is required";
    if (!password || !password.trim()) errs.password = "Password is required";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setIsSubmitting(true);

    try {
      //  CHANGED: Pass database to login method (handles empty string as null)
      const selectedDatabase = database && database.trim() ? database : null;
      const result = await Promise.resolve(
        login(username, password, selectedDatabase)
      );

      if (result === false) {
        setFormError("Invalid credentials");
        setIsSubmitting(false);
        return;
      }

      // Load user's chat data after successful login
      useChatStore.getState().setUser(username);

      // Create a fresh chat session ONLY on successful login
      startNewChatOnLogin();

      navigate("/", { replace: true });
    } catch (err) {
      setFormError(
        err?.message || "An error occurred while signing in. Please try again."
      );
      setIsSubmitting(false);
    }
  };

  // return statement is edited below

return (
  <div className="flex items-center justify-center min-h-screen px-4 py-10 bg-gray-50 dark:bg-black">
    {/* Centered login card - Apple style */}
    <div className="w-full max-w-md overflow-hidden bg-white shadow-lg dark:bg-gray-950 rounded-2xl">
      <div className="p-10">
        {/* Logo - Seamless, no background */}
        <div className="flex justify-center mb-16">
          <img
            src={datphAIcon}
            alt="Logo"
            className="object-contain w-16 h-16"
          />
        </div>

        {/* Header */}
        <div className="mb-8 text-center">
          <h2 className="mb-2 text-4xl font-semibold text-black dark:text-white">
            Sign In
          </h2>
          <p className="text-base text-gray-600 dark:text-gray-400">
            Enter your credentials to continue
          </p>
        </div>

        {/* Form */}
        <form className="space-y-5" onSubmit={handleSubmit} noValidate>
          {formError && (
            <div className="p-3 text-sm text-red-600 rounded-lg bg-red-50 dark:bg-red-900/20 dark:text-red-400">
              {formError}
            </div>
          )}

          {/* Database field */}
          <div>
            <label
              htmlFor="database"
              className="block mb-2 text-sm font-medium text-black dark:text-white"
            >
              Database <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <StorageIcon className="text-gray-500" fontSize="small" />
              </div>

              <select
                id="database"
                name="database"
                aria-invalid={!!errors.database}
                value={database}
                onChange={(e) => {
                  setDatabase(e.target.value);
                  if (errors.database)
                    setErrors((s) => ({ ...s, database: undefined }));
                }}
                className="w-full py-3 pl-10 pr-10 text-black transition-all duration-200 bg-white border border-gray-300 rounded-lg appearance-none cursor-pointer dark:bg-gray-900 dark:text-white dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-black dark:focus:ring-white focus:border-black hover:border-gray-500"
              >
                <option value="default">Sadafco</option>
                <option value="ekfc">EKFC Database (Airlines)</option>
                <option value="hotel">Hotel Database (Hospitality)</option>
              </select>

              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                <svg
                  className="w-5 h-5 text-black dark:text-white"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M19 9l-7 7-7-7"
                  />
                </svg>
              </div>
            </div>
            {errors.database && (
              <p className="mt-2 text-xs text-red-600">{errors.database}</p>
            )}
          </div>

          {/* Username field */}
          <div>
            <label
              htmlFor="username"
              className="block mb-2 text-sm font-medium text-black dark:text-white"
            >
              Username
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <PersonIcon
                  className="text-gray-600"
                  fontSize="small"
                />
              </div>
              <input
                id="username"
                name="username"
                type="text"
                autoComplete="username"
                required
                aria-required="true"
                aria-invalid={!!errors.username}
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                  if (errors.username)
                    setErrors((s) => ({ ...s, username: undefined }));
                }}
                placeholder="Enter your username"
                className="w-full py-3 pl-10 pr-4 text-black placeholder-gray-400 transition-all duration-200 bg-transparent border border-gray-200 rounded-lg dark:text-white dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent"
              />
            </div>
            {errors.username && (
              <p className="mt-2 text-xs text-red-600">{errors.username}</p>
            )}
          </div>

          {/* Password field */}
          <div>
            <label
              htmlFor="password"
              className="block mb-2 text-sm font-medium text-black dark:text-white"
            >
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <LockOutlinedIcon
                  className="text-gray-600"
                  fontSize="small"
                />
              </div>
              <input
                id="password"
                name="password"
                type="password"
                autoComplete="current-password"
                required
                aria-required="true"
                aria-invalid={!!errors.password}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (errors.password)
                    setErrors((s) => ({ ...s, password: undefined }));
                }}
                placeholder="Enter your password"
                className="w-full py-3 pl-10 pr-4 text-black placeholder-gray-400 transition-all duration-200 bg-transparent border border-gray-200 rounded-lg dark:text-white dark:border-gray-800 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:focus:ring-blue-600 focus:border-transparent"
              />
            </div>
            {errors.password && (
              <p className="mt-2 text-xs text-red-600">{errors.password}</p>
            )}
          </div>

          {/* Submit button - Black (Apple aesthetic) */}
          <button
            type="submit"
            disabled={isSubmitting}
            className={`w-full py-3 px-4 rounded-lg text-white font-semibold transition-all duration-200 flex items-center justify-center gap-2 ${
              isSubmitting
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-black hover:bg-gray-800 shadow-md hover:shadow-lg active:scale-[0.98]"
            } focus:outline-none focus:ring-2 focus:ring-black focus:ring-offset-2`}
          >
            <LoginIcon fontSize="small" />
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>

          {/* Footer security text */}
          <div className="pt-2 text-center">
            <p className="text-xs text-gray-400">
              Protected by enterprise security • RBAC enabled
            </p>
          </div>
        </form>
      </div>
    </div>
  </div>
);





};

export default LoginPage;
