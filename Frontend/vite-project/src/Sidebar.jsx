import React from "react";
import { Link } from "react-router-dom";
import Logout from "./Logout.jsx";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const user = JSON.parse(localStorage.getItem("user"));

  return (
    <div
      className={`fixed md:static top-0 left-0 h-full w-90 bg-gray-700 text-white p-5
      transform transition-transform duration-300 z-50
      ${isOpen ? "translate-x-0" : "-translate-x-full"}
      md:translate-x-0`}
    >
      <h1 className="text-2xl font-bold mb-6 underline">
        Task Management App
      </h1>
      {user ?.role === "admin" &&  (
   <Link className="text-2xl underline" to="/admin">Admin Panel</Link>
      )}

      <ul className="space-y-5 my-8 text-xl p-3">
        <li>
          <Link
            to="/dashboard"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Home
          </Link>
        </li>

        <li>
          <Link
            to="/dashboard/tasks"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Tasks
          </Link>
        </li>

        <li className="hover:text-gray-300 cursor-pointer">
          Projects
        </li>
      </ul>

      <div className="mt-120 pt-5 text-xl p-3">
        <Logout />
      </div>
    </div>
  );
};

export default Sidebar;