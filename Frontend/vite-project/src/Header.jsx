import React, { useState } from "react";
import { FaUser } from "react-icons/fa";

const Header = () => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const [open, setOpen] = useState(false);

  return (
    <div className="flex justify-end items-center p-4 rounded-lg relative">

      {/* <h3 className="text-xl font-bold">
        Task Management App
      </h3> */}

      {/* Profile Section */}
      <div className="relative">

        {/* Button */}
        <button
          onClick={() => setOpen(!open)}
          className="flex gap-3 bg-gray-200 border-2 px-6 py-4 rounded-lg shadow"
        >
          <FaUser className="text-2xl" /> {user.name || "Guest"} ▼
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute text-2xl right-0 mt-2 bg-white border rounded-lg shadow w-40">
            <p className="px-4 py-2 text-sm border-b">
              {user.email || "No Email"}
            </p>

            <button
              className="w-full text-left px-4 py-2 hover:bg-gray-100"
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
  );
};

export default Header;