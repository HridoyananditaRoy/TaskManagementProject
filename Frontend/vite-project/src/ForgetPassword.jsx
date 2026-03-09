import React, { useState } from "react";
import axiosInstance from "./axiosInstance";

const ForgetPassword = () => {
  const [email, setEmail] = useState("");
  const [resetLink, setResetLink] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axiosInstance.post("/forgot-password", { email });
      // backend should return the full link
      const link = res.data.link; 
      setResetLink(link);
      setEmail("");
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to send reset link.");
    }
  };

  return (
    <div>
      <h2>Forget Password</h2>
      <form onSubmit={handleSubmit}>
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          required
        />
        <button type="submit">Send Reset Link</button>
      </form>

      {/* ✅ Make the link clickable */}
      {resetLink && (
        <div style={{ marginTop: "10px" }}>
          <p>Click the link below to reset your password:</p>
          <a
            href={resetLink}       // must use href
            target="_blank"        // open in new tab
            rel="noopener noreferrer"
            style={{ textDecoration: "underline", color: "blue" }}
          >
            Reset Password
          </a>
        </div>
      )}
    </div>
  );
};

export default ForgetPassword;