// import React, { useState } from "react";
// import { useSearchParams } from "react-router-dom";
// import axiosInstance from "./axiosInstance";

// const ResetPassword = () => {
//   const [searchParams] = useSearchParams();
//   const [newPassword, setNewPassword] = useState("");
//   const [message, setMessage] = useState("");

//   const token = searchParams.get("token"); // read token from URL

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     if (!token) {
//       setMessage("No reset token found in URL");
//       return;
//     }
//     try {
//       const res = await axiosInstance.post("/reset-password", {
//         token,
//         new_password: newPassword,
//       });
//       setMessage(res.data.message);
//     } catch (err) {
//       console.error(err);
//       setMessage(
//         err.response?.data?.detail || "Failed to reset password. Token may be expired."
//       );
//     }
//   };

//   return (
//     <div style={{ padding: "2rem" }}>
//       <h2>Reset Password</h2>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="password"
//           placeholder="Enter new password"
//           value={newPassword}
//           onChange={(e) => setNewPassword(e.target.value)}
//           required
//         />
//         <button type="submit">Reset Password</button>
//       </form>
//       {message && <p>{message}</p>}
//     </div>
//   );
// };

// export default ResetPassword;



import React, { useState } from "react";
import { useSearchParams } from "react-router-dom";
import axiosInstance from "./axiosInstance";
import { useNavigate } from "react-router-dom";

const ResetPassword = () => {
  const [searchParams] = useSearchParams();
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const token = searchParams.get("token"); // token from URL

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) return setMessage("No reset token found");

    try {
      const res = await axiosInstance.post("/reset-password", {
        token,            // must match Pydantic model
        new_password: newPassword
      });
      setMessage(res.data.message);
      navigate("/dashboard"); // redirect to notifications page
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.detail || "Token may be expired");
    }
  };

 return (
  <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-4">
    <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
      <h2 className="text-2xl font-semibold text-gray-800 dark:text-gray-100 mb-6 text-center">
        Reset Password
      </h2>
      <form onSubmit={handleSubmit} className="space-y-4">
        <input
          type="password"
          placeholder="Enter new password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-gray-50 dark:bg-gray-900 text-gray-800 dark:text-gray-100"
        />
        <button
          type="submit"
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-md transition-colors duration-200"
        >
          Reset Password
        </button>
      </form>
      {message && (
        <p className="mt-4 text-center text-red-500 dark:text-red-400">{message}</p>
      )}
    </div>
  </div>
);
};

export default ResetPassword;