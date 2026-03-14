import React, { useEffect, useState } from "react";
import axiosInstance from "./axiosInstance";

const GetNotifications = () => {
  const [notifications, setNotifications] = useState([]);

  const fetchNotifications = async () => {
    try {
      const res = await axiosInstance.get("/notifications");
      setNotifications(res.data.notifications);
    } catch (err) {
      console.error("Failed to fetch notifications:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  return (
    <div>
      <h2>Notifications</h2>
      <ul>
        {notifications.map((n) => {
          const tokenMatch = n.message.match(/token=(.*)/);
          const token = tokenMatch ? tokenMatch[1] : null;

          return (
            <li key={n.id}>
              {token ? (
                <a
                  href={`http://localhost:5173/reset-password?token=${token}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Reset Password Link 
                </a>
              ) : (
                n.message
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default GetNotifications;