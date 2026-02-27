import React, { useState } from "react";
import Tasks from "./Tasks.jsx";
import { Outlet } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi";
import Statistics from "./Statistics.jsx";
import Sidebar from "./Sidebar.jsx";
import Logout from "./Logout.jsx";
import { ThemeContext } from "./ThemeContext";
import { FaUser } from "react-icons/fa";
import { useTheme } from "./ThemeContext";

const DashBoard = () => {
  const [isOpen, setIsOpen] = useState(false); //Added useState for Sidebar control
  // Open sidebar on mobile
  // Close sidebar on mobile
  // Without state → sidebar cannot toggle.
 
  const user = JSON.parse(localStorage.getItem("user"));
  const [open, setOpen] = useState(false);
  const {darkMode, toggleTheme} = useTheme()
 
  return (
      <div className="flex h-screen overflow-hidden ">
        {/* Mobile Overlay ://When sidebar opens on mobile:
// Background should dim = Clicking outside should close sidebar
// Without overlay: UX feels broken No way to close by clicking outside
       */}

        {isOpen && (
          <div
            className="fixed inset-0 bg-black bg-opacity-40 z-40 md:hidden"
            onClick={() => setIsOpen(false)}
          />
        )}

        <Sidebar isOpen={isOpen} setIsOpen={setIsOpen}></Sidebar>

        {/* // Main Content */}
        <div className="flex-1 bg-gray-300 p-6 overflow-y-auto dark:bg-gray-800">
          <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded-lg bg-gray-800 text-white"
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
          <div className="bg-gray-50 dark:bg-gray-900 shadow-lg p-4 rounded-lg relative">

  {/* Top Bar */}
  <div className="flex items-center justify-between mb-6">

   

    {/* 🔥 CENTER - Title */}
    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
      Dashboard
    </h1>

    {/* 🔥 RIGHT - User Dropdown */}
    <div className="relative">
      <button
        onClick={() => setOpen(open === "user" ? null : "user")}
        className="flex gap-2 items-center bg-gray-100 dark:bg-gray-700 px-5 py-2 rounded-lg shadow"
      >
        <FaUser /> {user?.name || "Guest"} ▼
      </button>

      {open === "user" && (
        <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-800 border rounded-lg shadow z-50">
          <p className="px-4 py-2 border-b text-sm">
            {user?.email || "No Email"}
          </p>

          <button
            className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700"
            onClick={() => {
              localStorage.clear();
              window.location.href = "/login";
            }}
          >
            Logout
          </button>
        </div>
      )}
    </div>
  </div>

  {/* 🔥 Page Content */}
  <Outlet />

</div>
        </div>
      </div>

  );
};

export default DashBoard;
