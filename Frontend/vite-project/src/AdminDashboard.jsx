import React, {useState, useEffect} from 'react'
import axiosInstance from "./axiosInstance.js"
import Sidebar from "./Sidebar.jsx"
import {Outlet} from "react-router-dom"
import Header from "./Header.jsx"


const AdminDashboard = () => {

    const [users, setUsers] = useState([])
    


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
      <Sidebar />

        {/* Main Content */}
      <div className="flex-1 p-6 overflow-y-auto">
        <Header />

        <h2 className="text-2xl font-bold mt-4">
          Admin Dashboard
        </h2>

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