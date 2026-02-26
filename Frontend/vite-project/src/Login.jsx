import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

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
    <div className="login-container">
      <h2 className="login-heading">Login</h2>
      <form onSubmit={handleLogin} className="login-form">
        <div className="input-group">
          <label htmlFor="email">Email:</label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="input-group">
          <label htmlFor="password">Password:</label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button type="submit" className="login-button">
          Login
        </button>
        <p>Didn't Registered Yet! 
         <a href="/"> Register</a></p>
        {message && <p className="login-message">{message}</p>} {/* show message */}
      </form>
    </div>
  );
};

export default Login;
