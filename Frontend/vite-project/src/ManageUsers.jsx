import React, {useState, useEffect} from 'react'
import axiosInstance from "./axiosInstance.js"
import {Link} from "react-router-dom";

const ManageUsers = () => {
     const [users, setUsers] = useState([])

     
    const fetchUsers = async ()=>{
        try {
            const res = await axiosInstance.get(`/admin/view`)
            setUsers(res.data);

        } catch (error) {
            console.log(error);
            
        }
    }

  
    //This runs when component loads
    useEffect(() => {
  fetchUsers();
}, []);

     const approveUser = async(id)=>{
        try {
             await axiosInstance.put(`/admin/approve/${id}`)
            fetchUsers(); //list refresh
        } catch (error) {
            console.log(error);
        }
    }

  return (
    <div>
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

          {(!user.isApproved || user.isApproved===true ) && (
            <>
            <Link to="/admin/approvals">
  <button className="bg-blue-500 text-white px-3 py-1 rounded">
    View Details
  </button>
</Link>

<button
  onClick={() => approveUser(user._id)}
  className="bg-green-500 text-white px-3 py-1 rounded"
>
  Approve
</button>
            </>
          )}
    </div>
  ))}
    </div>
  )
}

export default ManageUsers