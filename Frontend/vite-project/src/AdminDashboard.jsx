import React, {useState} from 'react'
import Sidebar from "./Sidebar.jsx"
import {Outlet} from "react-router-dom"
import Header from "./Header.jsx"
import { useTheme } from "./ThemeContext";
import {PieChart, Pie, Cell, Tooltip} from "recharts"


const AdminDashboard = () => {

    const [isOpen, setIsOpen] = useState(false);
    const {darkMode, toggleTheme} = useTheme()
    const data = [
  { name: "Completed", value: 400 },
  { name: "Pending", value: 300 },
  { name: "High Priority", value: 300 }
];
  
const COLORS = ["#3B82F6", "#F59E0B", "#EF4444"];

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

           {/* Chart */}
        <div className="mt-6 flex justify-center">
          <PieChart width={350} height={350}>
            <Pie
              data={data}
              dataKey="value"
              cx="50%"
              cy="50%"
              outerRadius={100}
              label
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={COLORS[index]} />
              ))}
            </Pie>

            <Tooltip />
          </PieChart>
</div>
       
  <Outlet></Outlet>
  </div>
  </div>
  );
}

export default AdminDashboard