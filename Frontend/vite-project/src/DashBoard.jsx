import React, {useState, useEffect} from "react";
import Tasks from "./Tasks.jsx";
import { Outlet } from "react-router-dom";
import { GiHamburgerMenu } from "react-icons/gi";
import Statistics from "./Statistics.jsx";
import Sidebar from "./Sidebar.jsx"
import Logout from "./Logout.jsx"
import { ThemeContext } from "./ThemeContext"

const DashBoard = () => {

  const [isOpen, setIsOpen] = useState(false) //Added useState for Sidebar control
    // Open sidebar on mobile
    // Close sidebar on mobile
    // Without state → sidebar cannot toggle.
    const [darkMode, setDarkMode] = useState(false)

const toggleTheme = () => {
  setDarkMode(prev => !prev)
}

useEffect(() => {
  if (darkMode) {
    document.documentElement.classList.add("dark")
  } else {
    document.documentElement.classList.remove("dark")
  }
}, [darkMode])


  return (
    <ThemeContext.Provider value={{darkMode, toggleTheme }}>
      <div className="flex h-screen overflow-hidden">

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
        <div className="flex-1 bg-gray-100 p-6 overflow-y-auto">
         <button
  onClick={toggleTheme}
  className="px-4 py-2 rounded-lg bg-gray-800 text-white"
>
  {darkMode ? "Light Mode" : "Dark Mode"}
</button>
          {/* Mobile Top Bar */}
        <div className="md:hidden mb-4">
          <button
            onClick={() => setIsOpen(true)}
            className="text-2xl"
          >
            ☰
          </button>
        </div>

          {/* <Statistics></Statistics> */}
          <Outlet></Outlet> 
          {/* The Outlet component in React Router is a powerful tool for rendering nested routes. */}
        </div>
      </div>
      </ThemeContext.Provider>
  );
};

export default DashBoard;
