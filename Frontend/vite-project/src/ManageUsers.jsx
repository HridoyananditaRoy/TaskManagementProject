
import React, { useState, useEffect } from "react";
import axiosInstance from "./axiosInstance.js";
import { Link } from "react-router-dom";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [action, setAction] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await axiosInstance.get("/admin/view");
      setUsers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const approveUser = async (id) => {
    try {
      await axiosInstance.put(`/admin/approve/${id}`);
      setAction("approve");
      setSelectedUser(id);
      fetchUsers();
    } catch (error) {
      console.log(error);
    }
  };

  const rejectUser = async (id) => {
    try {
      await axiosInstance.put(`/admin/reject/${id}`);
      setAction("reject");
      setSelectedUser(id);
      fetchUsers();
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="max-w-3xl mx-auto mt-5">

      {users.map((user) => (
        <div
          key={user._id}
          className="border p-4 rounded-lg my-4 flex justify-between items-center shadow-sm"
        >

          {/* USER DETAILS */}
          <div>
            <p className="font-semibold text-lg">{user.name}</p>
            <p className="text-gray-600">{user.email}</p>

            <p className="mt-1">
              Status:{" "}
              {user.isApproved ? (
                <span className="text-green-600 font-medium">
                  Approved ✅
                </span>
              ) : (
                <span className="text-yellow-500 font-medium">
                  Pending ⏳
                </span>
              )}
            </p>

            {/* SUCCESS MESSAGE */}
            {selectedUser === user._id && action === "approve" && (
              <p className="text-green-600 mt-2 text-sm">
                User approved successfully
              </p>
            )}

            {selectedUser === user._id && action === "reject" && (
              <p className="text-red-600 mt-2 text-sm">
                User rejected successfully
              </p>
            )}
          </div>

          {/* ACTION BUTTONS */}
          {!user.isApproved && (
            <div className="flex gap-2">

              <Link to="/admin/approvals">
                <button className="bg-blue-500 text-white px-3 py-1 rounded hover:bg-blue-600">
                  Details
                </button>
              </Link>

              <button
                onClick={() => approveUser(user._id)}
                className="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600"
              >
                Approve
              </button>

              <button
                onClick={() => rejectUser(user._id)}
                className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
              >
                Reject
              </button>

            </div>
          )}

        </div>
      ))}
    </div>
  );
};

export default ManageUsers;

// // how to use toggle feature in approve button
// // 1. create a state variable toggle and setToggle
// // 2. onClick of approve button, setToggle(true)
// // 3. conditionally render the approval details component based on toggle value

// // whats wrong if i click approval then it will toggle to reject component, how to fix it?
// // 1. create a state variable toggleValue and setToggleValue
// // 2. onClick of approve button, setToggleValue("approve")
// // 3. onClick of reject button, setToggleValue("reject")
// // 4. conditionally render the approval details component based on toggleValue value
