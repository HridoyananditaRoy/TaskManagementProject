// import React, { useState } from "react";
// import axiosInstance from "./axiosInstance";

// const ForgetPassword = () => {
//   const [email, setEmail] = useState("");
//   const [resetLink, setResetLink] = useState("");

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const res = await axiosInstance.post("/forgot-password", { email });
//       // backend should return the full link
//       const link = res.data.link; 
//       setResetLink(link);
//       setEmail("");
//     } catch (error) {
//       console.error("Error:", error);
//       alert("Failed to send reset link.");
//     }
//   };

//   return (
//     <div>
//       <h2>Forget Password</h2>
//       <form onSubmit={handleSubmit}>
//         <input
//           type="email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           placeholder="Enter your email"
//           required
//         />
//         <button type="submit">Send Reset Link</button>
//       </form>

//       {/* ✅ Make the link clickable */}
//       {resetLink && (
//         <div style={{ marginTop: "10px" }}>
//           <p>Click the link below to reset your password:</p>
//           <a
//             href={resetLink}       // must use href
//             target="_blank"        // open in new tab
//             rel="noopener noreferrer"
//             style={{ textDecoration: "underline", color: "blue" }}
//           >
//             Reset Password
//           </a>
//         </div>
//       )}
//     </div>
//   );
// };

// export default ForgetPassword;


import React, { useState } from "react";
import axiosInstance from "./axiosInstance";
import { useNavigate } from "react-router-dom";

const ForgetPassword = () => {
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setResetLink("");
    try {
      const res = await axiosInstance.post("/forgot-password", { email });
      const link = res.data.link; // assuming backend returns link
      setResetLink(link);
      setMessage("Password reset link sent successfully!");
      navigate("/dashboard/notifications"); // redirect to notifications page
      setEmail("");
    } catch (error) {
      console.error(error);
      setMessage("Failed to send reset link. Please try again.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 px-4">
      <div className="max-w-md w-full bg-white p-8 rounded-lg shadow-lg">
        <h2 className="text-2xl font-semibold mb-6 text-center text-gray-800">
          Reset Your Password
        </h2>

        {message && (
          <p
            className={`text-center mb-4 ${
              resetLink ? "text-green-600" : "text-red-600"
            }`}
          >
            {message}
          </p>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full px-4 py-3 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-blue-600 text-white font-medium rounded hover:bg-blue-700 transition-colors disabled:opacity-50"
          >
            {loading ? "Sending..." : "Send Reset Link"}
          </button>
        </form>

        {resetLink && (
          <div className="mt-6 text-center">
            <p className="text-gray-700 mb-2">Click the link below to reset:</p>
            <a
              href={resetLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:underline break-all"
            >
              {resetLink}
            </a>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgetPassword;