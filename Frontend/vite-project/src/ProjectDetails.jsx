import React, {useState, useEffect} from 'react';
import axiosInstance from "./axiosInstance.js";
import { useParams } from "react-router-dom";
import {useTheme} from "./ThemeContext.jsx"

const ProjectDetails = () => {
  
    const [taskTitle, setTaskTitle]  = useState("")
    const [project, setProject] = useState(null)
    const [projectTasks, setProjectTasks] = useState([])
    const [priority, setPriority] = useState("low");
    const {project_id} = useParams();
    const {darkMode} = useTheme()
    const user = JSON.parse(localStorage.getItem("user"));
    

    // Load Project when page loads
   useEffect(() => {
  if (!project_id) return;

  fetchProject();
  fetchProjectTasks();
}, [project_id]);


    // Fetch that single project
    const fetchProject = async()=>{
        try {
            const response = await axiosInstance.get(`/projects/${project_id}/`);
            
            setProject(response.data);
          
           
        } catch (error) {
            console.log(error.response?.data || error.message);
        }
     }

      // Get Project Tasks -> Read project id from URL
     const fetchProjectTasks = async()=>{
        try {
            const response = await axiosInstance.get(`/projects/${project_id}/tasks/`);

        setProjectTasks(response.data);

        } catch (error) {
            console.log(error.response?.data || error.message);
        }
     }

    //  Add tasks inside that project  // ✅ Add task inside this project
  const addTask = async () => {
    if (!taskTitle.trim()) return;

    try {
      const res = await axiosInstance.post(
        `/projects/${project_id}/tasks`,
        { title: taskTitle,  priority: priority }
      );

      setProjectTasks((prev) => [...prev, res.data]);
      setTaskTitle("");
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  };
   
  
 function removeTasks(task_id) {
  axiosInstance
    .delete(`/projects/${project_id}/tasks/${task_id}/`)
    .then(() => {
      setProjectTasks(prev =>
        prev.filter(task => task.id !== task_id)
      );
    })
    .catch(err => console.error(err));
}


const updateTaskName = (task) => {
  const currentName = task.title ?? task.taskName ?? "";
  const newName = prompt("Edit task name:", currentName);
  if (!newName || newName.trim() === "") return;

  const updatedTask = {
    taskName: newName,
    title: newName,
    completed: task.completed, // preserve current completed status
  };

  axiosInstance
    .patch(`/update/${task.id}`, updatedTask)
    .then(() => {
      setProjectTasks(prev =>
        prev.map(t => (t.id === task.id ? { ...t, ...updatedTask } : t))
      );
    })
    .catch(err => console.error(err));
};

  return (
    <div className={`p-6 ${darkMode ? "bg-gray-900 text-white" : "bg-white text-gray-900"} min-h-screen`}>
    {project &&  (
        <>
          <h2 className="text-2xl font-bold">{project.title}</h2>
          <p>Priority: {project.priority}</p>
        </>
      )}

      {/* Add Task */}
    {(user?.role === "user" || user?.role === "admin") && ( <div className="mt-6">
        <input
          type="text"
          value={taskTitle}
          onChange={(e) => setTaskTitle(e.target.value)}
          placeholder="Add task..."
          className="border px-3 py-2"
        />
        <select
  value={priority}
  onChange={(e) => setPriority(e.target.value)}
  className="border px-3 py-2 ml-2"
>
  <option value="high">High</option>
  <option value="medium">Medium</option>
  <option value="low">Low</option>
</select>
        <button
          onClick={addTask}
          className="bg-blue-500 text-white px-4 py-2 ml-2"
        >
          Add Task
        </button>
      </div>
    )}

      {/* Task List */}
     {(user?.role ==="admin" || user?.role ==="user") && projectTasks.length >0 && ( <div className="mt-6 space-y-3">
        {projectTasks.map((task) => (
          <div key={task.id} className="border p-3 rounded">
           {task.title || task.taskName}
         
  
      <button
        onClick={() => updateTaskName(task)}
        className="ml-15 px-4 py-2 text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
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

          
        ))}
       
{/* 
        {projectTasks.length === 0 && (
          <p className="text-gray-400">No tasks found.</p>
        )} */}
      </div>
)} 
    </div>
  );
};

export default ProjectDetails