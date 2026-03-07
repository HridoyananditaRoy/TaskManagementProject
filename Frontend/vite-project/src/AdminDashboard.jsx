import React, {useState} from 'react'
import Sidebar from "./Sidebar.jsx"
import {Outlet} from "react-router-dom"
import Header from "./Header.jsx"
import { useTheme } from "./ThemeContext.jsx";



const AdminDashboard = () => {

    const [isOpen, setIsOpen] = useState(false);
    const {darkMode, toggleTheme} = useTheme()
  

  return (
     <div className="flex h-screen overflow-hidden">
      <Sidebar isOpen={isOpen} setIsOpen={setIsOpen} />

        {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        
         <button
            onClick={toggleTheme}
            className="px-4 py-2 rounded-lg bg-gray-800 text-white"
          >
            {darkMode ? "Light Mode" : "Dark Mode"}
          </button>
        <Header />

       
  <Outlet></Outlet>
  </div>
  </div>
  );
}

export default AdminDashboard