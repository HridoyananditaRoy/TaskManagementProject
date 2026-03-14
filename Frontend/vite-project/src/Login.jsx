import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";
import ForgetPassword from "./ForgetPassword.jsx";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState(""); // new state for messages

  const navigate = useNavigate(); //initialise

  const handleLogin = async (e) => {
    e.preventDefault();

    const data = new URLSearchParams();
    data.append("username", email); // FastAPI expects 'username'
    data.append("password", password);

    try {
      const response = await axios.post("http://localhost:8000/login", data);
      console.log("Login successful:", response.data);

      setMessage("Login successful!"); // show success message
    localStorage.setItem("token", response.data.access_token);
localStorage.setItem("user", JSON.stringify(response.data.user));

if (response.data.user.role === "admin") {
  navigate("/admin");
} else {
  navigate("/dashboard/tasks");
}
      // Optional: redirect after login
      // window.location.href = "/dashboard";

    } catch (error) {
      console.error("Login failed:", error.response?.data);
      setMessage("Login failed: " + (error.response?.data?.detail || "Unknown error"));
    }
  };

 return (
  <div className="min-h-screen flex items-center justify-center bg-gray-100">
    <div className="w-full max-w-sm bg-white p-8 rounded-lg shadow-md">

      <h2 className="text-2xl font-semibold text-center text-gray-800 mb-6">
        Login
      </h2>

      <form onSubmit={handleLogin} className="space-y-4">

        {/* Email */}
        <div>
          <label 
            htmlFor="email" 
            className="block text-sm text-gray-600 mb-1"
          >
            Email
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-500
                       focus:border-blue-500 transition"
          />
        </div>

        {/* Password */}
        <div>
          <label 
            htmlFor="password" 
            className="block text-sm text-gray-600 mb-1"
          >
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm
                       focus:outline-none focus:ring-2 focus:ring-blue-500
                       focus:border-blue-500 transition"
          />
        </div>

        {/* Login Button */}
        <button
          type="submit"
          className="w-full bg-blue-600 text-white py-2 rounded-md 
                     font-medium hover:bg-blue-700 transition duration-200"
        >
          Log In
        </button>

        {/* Register Link */}
        <p className="text-sm text-center text-gray-600">
          Didn’t register yet?{" "}
          <a 
            href="/" 
            className="text-blue-600 font-medium hover:underline"
          >
            Register
          </a>
        </p>
          <p className="text-sm text-center text-gray-600">
             <a href="/forget-password" className="text-blue-600 font-medium hover:underline">
            Forget Password?
          </a>
          </p>
      

        {/* Message */}
        {message && (
          <p className="text-sm text-center text-red-500">
            {message}
          </p>
        )}

      </form>
    </div>
      
    </div>
  
);
};

export default Login;


// whats wrong why not redirecting from google login to dashboard?
// check if token is being stored in localStorage and if navigate is being called correctly.
//  Also check backend logs to see if google login endpoint is being hit and returning expected response.
// All done, why error