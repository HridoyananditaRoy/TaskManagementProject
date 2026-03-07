import React, { useState, useEffect } from "react";
import axiosInstance from "./axiosInstance.js"
import { useTheme } from "./ThemeContext.jsx"
import {PieChart, Pie, Cell, Tooltip, Legend} from "recharts"

const Statistics = () => {

  const { darkMode } = useTheme()
    const [stats, setStats] = useState({
  totalTasks: 0,
  completedTasks: 0,
  pendingTasks: 0,
  highPriorityTasks: 0,
  tasks: []
});

const data = [
  { name: "Completed", value: stats.completedTasks },
  { name: "Pending", value: stats.pendingTasks },
  { name: "High Priority", value: stats.highPriorityTasks }
];

 const COLORS = ["#3B82F6", "#F59E0B", "#EF4444"];

// Fetch stats
    useEffect(()=>{
        axiosInstance.get("/dashboard/stats")
        .then(res => setStats(res.data))
        .catch(err => console.log(err))
    },[])

 return (
    // Use responsive breakpoints:
//     | Screen Size   | Columns   |
// | ------------- | --------- |
// | Mobile        | 1 column  |
// | Small tablets | 2 columns |
// | Large screens | 4 columns |


 <div className="flex flex-col h-full space-y-6">

  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 p-7">
    <div className="bg-white p-12 rounded-xl shadow text-center">
      <h3 className="text-lg font-semibold">Total Tasks</h3>
      <p className="text-2xl" >{stats.totalTasks}</p>
    </div>
     <div className="bg-white p-12 rounded-xl shadow text-center">
      <h3 className="text-lg font-semibold">completed Tasks</h3>
       <p className="text-2xl" >{stats.completedTasks}</p>
    </div>
     <div className="bg-white p-12 rounded-xl shadow text-center">
      <h3 className="text-lg font-semibold">Pending Tasks</h3>
       <p className="text-2xl" >{stats.pendingTasks}</p>
    </div>
    <div className="bg-white p-12 rounded-xl shadow text-center">
      <h3 className="text-lg font-semibold">High Priority Tasks</h3>
       <p className="text-2xl" >{stats.highPriorityTasks}</p>
    </div>
    </div>
    <div
        className={`rounded-xl shadow flex-1 p-6 overflow-y-auto transition
        ${darkMode ? "bg-gray-800 text-white" : "bg-gray-200 text-black"}
        `}
      >


<PieChart width={520} height={300}>
  <Pie
    data={data}
    dataKey="value"
    nameKey="name"
    cx="50%"
    cy="50%"
    outerRadius={100}
     fill="#3B82F6"  
    label={({ name, percent }) =>
    `${name} ${(percent * 100).toFixed(0)}%`
  }
  >
     {data.map((entry, index) => (
      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
    ))}
  </Pie>

  <Tooltip />
  <Legend />
</PieChart>

  <h2 className="text-xl font-bold mb-4">Tasks Overview</h2>

  {stats.tasks.length === 0 ? (
    <p className="text-gray-500">No tasks found</p>
  ) : (
    <div className="space-y-3">
      {stats.tasks.map((task) => (
        <div
          key={task._id || task.id}
          className="p-4 border rounded-lg flex justify-between items-center"
        >
          <div>
            <p className="font-semibold">{task.taskName || task.title}</p>
            <p className="text-sm text-black">
              {task.completed ? " Completed ✔" : "Pending..."}
            </p>
          </div>

          <div className="text-sm text-black">
            {task.createdAt
              ? new Date(task.createdAt).toLocaleString()
              : ""}
          </div>
        </div>
      ))}
    </div>
  )}
</div>
  </div>
);
}

export default Statistics