import React, { useState, useEffect, useMemo } from "react";
import axiosInstance from "./axiosInstance.js";
import { useTheme } from "./ThemeContext.jsx"
import { useNavigate } from "react-router-dom";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [inputValue, setInputValue] = useState("");
  const [priority, setPriority] = useState("Low");
  const [searchByDate, setSearchByDate] = useState("");
   const { darkMode} = useTheme()
   const navigate = useNavigate();
   const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const res = await axiosInstance.get("/projects/");
      setProjects(res.data);
    } catch (error) {
      console.log(error.response?.data || error.message);
    }
  };

 {/* Add Project */
  const projectsAdd = async () => {
    if (inputValue.trim() === "") return;

    try {
      const res = await axiosInstance.post("/projects/", {
        title: inputValue,
        priority: priority,
      });

      setProjects((prev) => [...prev, res.data]);
      setInputValue("");
      setPriority("Low");
    } catch (err) {
      console.error(err.response?.data || err.message);
    }
  };

  const removeProject = async (id) => {
  try {
    await axiosInstance.delete(`/projects/${id}`);
    setProjects(prev => prev.filter(p => p.id !== id));
  } catch (err) {
    console.error(err);
  }
};

const updateProject = async (project) => {
  const newTitle = prompt("Edit project title:", project.title);
  if (!newTitle || newTitle.trim() === "") return;

  try {
    await axiosInstance.patch(`/projects/${project.id}/`, {
      title: newTitle,
    });

    setProjects(prev =>
      prev.map(p =>
        p.id === project.id ? { ...p, title: newTitle } : p
      )
    );
  } catch (err) {
    console.error(err);
  }
};
  // 🔥 Filter by date dynamically
  const filteredProjects = useMemo(() => {
    if (!searchByDate) return projects;

    return projects.filter((project) => {
      const projectDate = new Date(project.createdAt)
        .toISOString()
        .split("T")[0];
      return projectDate === searchByDate;
    });
  }, [projects, searchByDate]);

  return (
    
  <div
  className={`w-full min-h-screen px-4 sm:px-6 md:px-10 transition-all duration-300  ${
    darkMode
      ? "bg-gray-700 text-white"
      : "bg-gray-200 text-black"
  }`}
>

     {/* Main Content */}
    <div className="flex-1 flex justify-center items-start py-10">
    <div
 className={`w-full max-w-xl sm:max-w-2xl shadow-lg rounded-xl p-4 sm:p-6 transition-all duration-300 ${
  darkMode
    ? "bg-gray-800 text-gray-100"
    : "bg-white text-gray-900"
}`}
>     

      <h2 className="text-2xl font-bold mb-6">My Projects</h2>

       
  <div className="flex flex-wrap gap-3 mb-6">
     <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Enter project title..."
          className="flex-1 px-4 py-2 border rounded-lg"
        />

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="w-40 px-3 py-2 border rounded-lg"
        >
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>

        <button
          onClick={projectsAdd}
          className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg"
        >
          Add
        </button> 

        {/* Date Filter */}
        <input
          type="date"
          value={searchByDate}
          onChange={(e) => setSearchByDate(e.target.value)}
          className="ml-3 px-3 py-2 border rounded-lg"
        />
      </div>

      {/* Projects List */}
      <div className="space-y-4">
       {filteredProjects.map((project) => (
  <div
    key={project.id}
    onClick={() => navigate(`${project.id}`)}
    className="p-5 rounded-xl shadow-sm border bg-white hover:shadow-md transition"
  >
            <h4 className="text-lg font-semibold dark:text-gray-800">{project.title}</h4>

            <p className="text-sm text-gray-800 dark:text-white">
              Priority: {project.priority}
            </p>

            <p className="text-xs text-gray-400">
              Created: {new Date(project.createdAt).toLocaleDateString()}
            </p>
             {/* Buttons */}
    <div className="flex gap-2 shrink-0">
      <button
        onClick={(e) => { e.stopPropagation();
           updateProject(project); 
          }}
        className="px-4 py-2 text-sm font-medium bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
      >
        Edit
      </button>

      <button
        onClick={(e) => { e.stopPropagation(); removeProject(project.id); }}
        className="px-4 py-2 text-sm font-medium bg-red-500 hover:bg-red-600 text-white rounded-lg transition"
      >
        Delete
      </button>
    </div>
          </div>
           

        ))}
      </div>

      {/* Empty State */}
      {filteredProjects.length === 0  || (user?.role === "user" && !user.isApproved ) && (
        <p className="mt-6 text-gray-400">No projects found.</p>
      )}

      {(user?.role === "user" && !user.isApproved ) && (
        <p className="mt-6 text-red-500">User not approved.</p>
      )}

    </div>
    </div>
    </div>
  );
};
}
export default Projects;