import React, { useState } from "react";
import { FaUser } from "react-icons/fa";


const Header = () => {
  const user = JSON.parse(localStorage.getItem("user")) || {};
  const [open, setOpen] = useState(false);

  return (
    <div className="flex justify-between bg-gray-50 shadow-lg items-center p-4 rounded-lg relative">
<p className="text-2xl font-bold">Admin Dashboard</p>


      {/* <h3 className="text-xl font-bold">
        Task Management App
      </h3> */}

      {/* Profile Section */}
      <div className="relative">
        
        {/* Button */}
        <button
          onClick={() => setOpen(!open)}
          className="flex gap-3 bg-gray-100 border-2 px-6 py-4 rounded-lg shadow"
        >
          <FaUser className="text-xl" /> {user.name || "Guest"} ▼
        </button>

        {/* Dropdown */}
        {open && (
          <div className="absolute text-xl right-0 mt-2 bg-white border rounded-lg shadow w-48">
            <p className="px-2 py-2 text-xl border-b">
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