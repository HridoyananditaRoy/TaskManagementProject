import React, {useState, useEffect} from 'react'
import axiosInstance from "./axiosInstance.js"
import Sidebar from "./Sidebar.jsx"
import {Outlet} from "react-router-dom"
import Header from "./Header.jsx"
import { useTheme } from "./ThemeContext";


const AdminDashboard = () => {

    const [users, setUsers] = useState([])
    const [isOpen, setIsOpen] = useState(false);
    const {darkMode, toggleTheme} = useTheme()


    const fetchUsers = async ()=>{
        try {
            const res = await axiosInstance.get(`/admin/view`)
            setUsers(res.data);

        } catch (error) {
            console.log(error);
            
        }
    }

    
    const approveUser = async(id)=>{
        try {
             await axiosInstance.put(`/admin/approve/${id}`)
            fetchUsers(); //list refresh
        } catch (error) {
            console.log(error);
        }
    }

    //This runs when component loads
    useEffect(() => {
  fetchUsers();
}, []);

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

        {users.map((user) => (
        <div 
        key={user._id}
        className="border p-4 rounded-lg my-3 flex justify-between">

           <div>
              <p>{user.name}</p>
              <p>{user.email}</p>
              <p>
    Status:{" "}
    {user.isApproved ? (
      <span className="text-green-600">Approved ✅</span>
    ) : (
      <span className="text-yellow-500">Pending ⏳</span>
    )}
  </p>
            </div>

          {!user.isApproved && (
            <button onClick={() => approveUser(user._id)}
             className="bg-green-500 text-white px-3 py-1 rounded">
              Approve
            </button>
          )}
    </div>
  ))}
  <Outlet></Outlet>
  </div>
  </div>
  );
}

export default AdminDashboard