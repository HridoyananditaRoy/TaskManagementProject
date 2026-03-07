import React, {useState} from 'react'
import { useTheme } from "./ThemeContext.jsx";
import { useEffect } from 'react';
import axiosInstance from "./axiosInstance.js";


const Settings = () => {
    // const [user, setUser] = useState(null);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const {darkMode, toggleTheme} = useTheme()
   
    useEffect(()=>{
        axiosInstance.get("/user/me").then(res=>{
            // setUser(res.data)

            // Auto-populate form fields with user data
            // This fills the form fields with backend data
            //  as soon as the component mounts.
            setName(res.data.name || "");
            setEmail(res.data.email || "");

        })
        .catch(err=> console.error(err))
    },[]);

    const handleSave = async()=>{
        try {
            await axiosInstance.put("/user/update", { name, email });
            alert("Profile updated successfully!");

            // Update localStorage user data after successful update
            const updatedUser = {
                ...JSON.parse(localStorage.getItem("user")),
                name,
                email
            };
            localStorage.setItem("user", JSON.stringify(updatedUser));

            // ✅ Force page refresh OR better → update context
    window.location.reload();
            
        } catch (error) {
            console.error("Error updating profile:", error);
        }
    }

  return (
    <div className={`p-6 rounded-lg ${darkMode ? "bg-gray-800 text-white" : "bg-white text-gray-800"}`}>
        <h1>Settings</h1>
        {/* Auto populate form fields */}
        <div className="flex flex-col gap-4">
        <div>
            <label>Name</label>
           <input
  className="border p-2 w-full bg-white text-black rounded"
  type="text"
  value={name}
  onChange={(e) => setName(e.target.value)}
/>
        </div>
        <div>
            <label>Email</label>
            <input
            className="border p-2 w-full bg-white text-black rounded"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
            />
        </div>
        <button 
  className="bg-blue-500 text-white px-4 py-2 rounded"
  onClick={handleSave}
>
  Save
</button>
          </div>
          </div>
  );
}

export default Settings