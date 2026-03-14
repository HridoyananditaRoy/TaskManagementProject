import React, {useState} from "react";
import { Link } from "react-router-dom";
import Logout from "./Logout.jsx";

const Sidebar = ({ isOpen, setIsOpen }) => {
  const user = JSON.parse(localStorage.getItem("user"));
const [open, setOpen] = useState(false);

  return (
    <div
      className={`fixed md:static top-0 left-0 h-full w-82 bg-gray-800 text-white p-5
      transform transition-transform duration-300 z-50
      ${isOpen ? "translate-x-0" : "-translate-x-full"}
      md:translate-x-0`}
    >
      <h1 className="text-2xl font-bold mb-13 underline">
        Task Management App
      </h1>
      {user ?.role === "admin" &&  (
   <button><Link className="bg-gray-800 text-white text-2xl rounded-xl py-3 px-3  hover:bg-gray-400" to="/admin">Admin Panel</Link></button>
      )}

      {user?.role === "user" && !user.isApproved && (
        <>
         <ul className="space-y-5 my-4 text-xl p-3">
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
          <Link
            to="/dashboard/projects"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
             Projects
          </Link>
         
        </li>
         {/* <li>
          <Link
            to="/dashboard/settings"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Settings
          </Link>
        </li> */}
         <li>
          <Link
            to="/dashboard/approval"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Approval Form
          </Link>
        </li>

      </ul>
        </>
      )}

      {user ?.role === "user" && user.isApproved === true  && (
        <>
        <ul className="space-y-5 my-4 text-xl p-3">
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
          <Link
            to="/dashboard/projects"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
             Projects
          </Link>
         
        </li>
         <li>
          <Link
            to="/dashboard/settings"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Settings
          </Link>
        </li>

         <li>
          <Link
            to="/dashboard/notifications"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Get Notifications
          </Link>
        </li>

      </ul>
        </>
      )}
      
      {user?.role === "admin" && (
        <>
       <ul className="space-y-5 my-4 text-xl p-3">
        <li>
          <Link
            to="/admin"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Home
          </Link>
        </li>

        <li>
          <Link
            to="/admin/tasks"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
            Manage Tasks
          </Link>
        </li>

        <li className="hover:text-gray-300 cursor-pointer">
          <Link
            to="/admin/projects"
            onClick={() => setIsOpen(false)}
            className="hover:text-gray-300"
          >
             Manage Projects
          </Link>
         
        </li>
      </ul>
        {/* 🔥 LEFT - Admin Dropdown */}
           <div className="relative">
            {user?.role === "admin" ? 
            (<>
              <button
               onClick={() => setOpen(open === "admin" ? null : "admin")}
               className="flex  items-center text-xl dark:text-gray-800 dark:bg-gray-700 px-5 py-2 rounded-lg shadow"
             >
               Admin ▼
             </button>
       
             {open === "admin" && (
               <div className="absolute left-0 mt-2 w-40 bg-white dark:bg-gray-800 border rounded-lg shadow z-50">
                 <button className="block w-full text-left px-4 py-2 hover:bg-gray-100 text-black dark:hover:bg-gray-700 dark:text-black">
                  <Link to="/admin/view">Manage Users</Link>
                 </button>
                 {/* <button className="block w-full text-left px-4 py-2 hover:bg-gray-100 dark:hover:bg-gray-700 text-black">
                   Settings
                 </button> */}
               </div>
             )}
             </>
            ):(
              <div className="px-5 py-2 bg-gray-200 rounded-lg">
             User Panel
           </div>
            )}
           </div>
        </>
      )}

      {/* <div className="mt-120 pt-5 text-xl p-3">
        <Logout />
      </div> */}
    </div>
  );
};

export default Sidebar;