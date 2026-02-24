import React, {useState, useEffect} from 'react'
// import axios from "axios"
import axiosInstance from "./axiosInstance.js"
// If a request needs JWT → NEVER use axios directly
// ✔ Always use axiosInstance
import "./index.css";
import Logout from "./Logout.jsx"
import Sidebar from "./Sidebar.jsx"


function Tasks () {

    const [tasks, setTasks] = useState([]);
    const [inputValue, setInputValue] = useState("");
    const [priority, setPriority] = useState("low")
    const [search, setSearch] = useState("");
    const [priorityFilter, setPriorityFilter] = useState("all");
    const [searchByDate, setSearchByDate] = useState("");
    const [darkMode, setDarkMode] = useState(false); //Create Theme State

    //  const BASE_URL = "http://127.0.0.1:8000";

    //  // Load tasks from backend
   const fetchTasks = ()=>{
    axiosInstance.get(`/get`)
    .then((res)=> setTasks(res.data))
    .catch((err)=> console.error(err))

   }
   
   
   useEffect(()=>{
    fetchTasks()
   },[]) //You didn’t add a dependency array ([]). Without it, 
   // this runs on every render, causing an infinite loop.

    function taskAdd() {
        if (inputValue.trim() === "") return; // avoid empty items

        console.log("Priority BEFORE sending:", priority);
        console.log("FINAL PRIORITY BEFORE API CALL:", priority);

        console.log("BODY BEING SENT TO BACKEND:", {
  taskName: inputValue,
  priority: priority
});
axiosInstance.post("/add", {
  taskName: inputValue,
  priority: priority
}).then((res) => {
      // Add new task to UI instantly
      setTasks((prev) => [...prev, res.data]);

      // Clear input
      setInputValue("");
    })
    .catch((err) => console.error(err));
}

        // axiosInstance.post(`/add`, {taskName: inputValue})
        // .then((res)=>{
        //      setTasks([...tasks, res.data]); //add task
        //      setInputValue(""); // clear input
        // }).catch((err)=>{
        //     console.error(err)
        // })

       

    // tasks → your current array 
    // filter() → removes the clicked task
//    setTasks(...) → updates React state


    function removeTasks(id) {
        // setTasks(tasks.filter((item, i)=> i!== index))
       axiosInstance.delete(`/delete/${id}`)
        .then(()=> setTasks(tasks.filter((task)=> task.id!== id)))
        .catch((err) => console.error(err));
    }   



    function changeHandler(e) {
        setInputValue(e.target.value)
    }

const toggleCompleted = (task) => {
  const updatedTask = {
    taskName: task.taskName,
    completed: !task.completed,
  };

  // 1️ Update backend first
  axiosInstance
    .patch(`/update/${task.id}`, updatedTask)
    .then(() => {
      // 2️ Update local state after backend success
      setTasks(tasks.map(t =>
        t.id === task.id ? { ...t, ...updatedTask } : t
      ));
    })
    .catch(err => console.error(err));
};

const updateTaskName = (task) => {
  const newName = prompt("Edit task name:", task.taskName);
  if (!newName || newName.trim() === "") return;

  const updatedTask = {
    taskName: newName,
    completed: task.completed, // preserve current completed status
  };

  axiosInstance
    .patch(`/update/${task.id}`, updatedTask)
    .then(() => {
      setTasks(tasks.map(t =>
        t.id === task.id ? { ...t, ...updatedTask } : t
      ));
    })
    .catch(err => console.error(err));
};

const filteredTasks = tasks
  // Search filter
  .filter(task =>
    task.taskName.toLowerCase().includes(search.toLowerCase())
  )
  // Priority filter
  .filter(task =>
    priorityFilter === "all" || priorityFilter === null
      ? true
      : task.priority === priorityFilter
  )

  //Date Filter
  .filter(task => {
    if(searchByDate === "") return true;

    const taskDate = task.createdAt?.slice(0, 10);

  return taskDate === searchByDate;
  });

//filter() → removes tasks not matching
//includes() → checks if name contains typed text
//toLowerCase() → makes search case-insensitive

const toggleTheme = ()=>{
  setDarkMode(prev => !prev)
};

return (

  <div
  className={`w-full min-h-screen px-4 sm:px-6 md:px-10 transition-all duration-300 ${
    darkMode
      ? "bg-gray-900 text-white"
      : "bg-gray-200 text-black"
  }`}
>
    {/* px-4 → mobile padding , sm:px-6 → tablet, md:px-10 → desktop */}
   
    {/* Main Content */}
    <div className="flex-1 flex justify-center items-start py-10">
    <div
 className={`w-full max-w-xl sm:max-w-2xl shadow-lg rounded-xl p-4 sm:p-6 transition-all duration-300 ${
  darkMode
    ? "bg-gray-800 text-gray-100"
    : "bg-white text-gray-900"
}`}
>              {/*Mobile → smaller padding, Tablet/Desktop → larger padding  */}

<div className="flex justify-end mb-4">
  <button
    onClick={toggleTheme}
    className="px-4 py-2 rounded-lg bg-gray-800 text-white hover:bg-gray-700 transition"
  >
    {darkMode ? "Light Mode" : "Dark Mode"}
  </button>
</div>

        {/* Heading */}
        <h2 className="text-3xl font-bold text-center mb-6">
          To-Do List
        </h2>

        <div className="flex flex-row sm:flex-row gap-3 mb-6">

  {/* Task Input */}
  <input
    type="text"
    value={inputValue}
    onChange={changeHandler}
    placeholder="Enter task..."
    className="flex-1 px-4 py-2 w-40 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
  />

  {/* Priority Dropdown */}
  <select
    value={priority}
    onChange={(e) => setPriority(e.target.value)}
    className="flex flex-col w-40 px-3 py-2 border rounded-lg bg-white text-black"
  >
    <option value="high">High Priority</option>
    <option value="medium">Medium Priority</option>
    <option value="low">Low Priority</option>
  </select>

  {/* Add Button */}
  <button
    onClick={taskAdd}
    className="bg-blue-500 align-center w-28 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition"
  >
    Add
  </button>

</div>

    <input type="text" placeholder="Search Tasks"
     className="border rounded-lg mb-8 px-6 py-1 " value={search}
     onChange={(e)=> setSearch(e.target.value)} //Now search state updates.
     />
     <select
  value={priorityFilter || "all"}
  onChange={(e) => setPriorityFilter(e.target.value)}
  className="border rounded-lg mb-6 px-4 py-1 ml-5"
>
  <option value="all">All Priorities</option>
  <option value="high">High</option>
  <option value="medium">Medium</option>
  <option value="low">Low</option>
</select>

  <input className="ml-5 rounded-lg border p-2" type="date" 
  value={searchByDate}
  onChange={(e)=> setSearchByDate(e.target.value)} //Getting the selected Date
   />
        {/* Task List */}
        <ul className="space-y-4">
          {filteredTasks.map((task) => (
       <li
  key={task.id}
  className={`p-5 rounded-xl shadow-sm border transition-all duration-200 hover:shadow-md flex flex-col gap-4 ${
    task.completed ? "bg-green-50 border-green-200" : "bg-white"
  }`}
>

  {/* Top Row */}
  <div className="flex items-start justify-between gap-4">

    {/* Task Info */}
    <div className="flex-1 min-w-0">
      <h3 className={`text-xl font-semibold truncate ${
        task.completed ? "line-through text-gray-400" : "text-gray-800"
      }`}>
        {task.taskName}
      </h3>

   

      {/* Priority Badge */}
      <span
        className={`inline-block mt-2 text-xs font-medium px-3 py-1 rounded-full ${
          task.priority === "high"
            ? "bg-red-100 text-red-600"
            : task.priority === "medium"
            ? "bg-yellow-100 text-yellow-700"
            : "bg-green-100 text-green-700"
        }`}
      >
        {task.priority.toUpperCase()}
      </span>
    </div>

    {/* Buttons */}
    <div className="flex gap-2 shrink-0">
      <button
        onClick={() => updateTaskName(task)}
        className="px-4 py-2 text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
      >
        Edit
      </button>

      <button
        onClick={() => removeTasks(task.id)}
        className="px-4 py-2 text-sm font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
      >
        Delete
      </button>
    </div>
  </div>

  {/* Bottom Row */}
  <div className="flex items-center justify-between text-sm text-gray-500">

    {/* Completed */}
    <label className="flex items-center gap-2 cursor-pointer">
      <input
        type="checkbox"
        checked={task.completed}
        onChange={() => toggleCompleted(task)}
        className="w-4 h-4 accent-green-500"
      />
      Completed
    </label>

    {/* Date */}
    <span>
      {task.createdAt &&
        new Date(task.createdAt).toLocaleString("en-IN", {
          timeZone: "Asia/Kolkata",
        })}
    </span>
  </div>
</li>
          ))}
        </ul>
      </div>
    </div>
  </div>
);
}

export default Tasks


// ---------------------------------------------------------
 // Load tasks on first render
    // localStorage is only for storing data locally in the browser, but once you connect to FastAPI:
//     The backend will store tasks permanently in MongoDB.
// React state (useState) will just be a temporary copy of backend data in memory.
// localStorage is no longer needed and can cause confusion if you keep it alongside the backend.
//     useEffect(()=>{
//         const savedTasks = localStorage.getItem("tasks");
//         if(savedTasks){
//             setTasks(JSON.parse(savedTasks));
//         }
//     },[])

    
//   // Save tasks whenever they change
//     useEffect(()=>{
//         localStorage.setItem("tasks", JSON.stringify(tasks));
//     },[tasks])