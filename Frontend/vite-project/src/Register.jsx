import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css"; // you can reuse same CSS

const Register = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8000/user/", {
        name,
        email,
        password,
        role:"user"
      });

      console.log("Registration successful:", response.data);
      setMessage("Registration successful! Redirecting to login...");

      // Redirect to login after 1.5 sec
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (error) {
      console.error("Registration failed:", error.response?.data);
      setMessage(
        "Registration failed: " +
          (error.response?.data?.detail || "Unknown error")
      );
    }
  };

  return (
    <div className="login-container">
      <h2 className="login-heading">Register</h2>

      <form onSubmit={handleRegister} className="login-form">
        <div className="input-group">
          <label>Name:</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter your name"
            required
          />
        </div>

        <div className="input-group">
          <label>Email:</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your email"
            required
          />
        </div>

        <div className="input-group">
          <label>Password:</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            required
          />
        </div>

        <button type="submit" className="login-button">
          Register
        </button>
        <p>Already registered! Click  <a href="/login"> Login</a></p>
        {message && <p className="login-message">{message}</p>}
      </form>
    </div>
  );
};

export default Register;
