import {useNavigate} from "react-router-dom"

import React from 'react'

// 👉 MongoDB has nothing to do with logout on the frontend.
function Logout ()  {

    const navigate = useNavigate()

    const handleLogout = ()=>{
    localStorage.clear(); // clears everything (safe for now)
    navigate("/login", { replace: true });
  };

  return (
    <button  onClick={handleLogout}>
        Logout
    </button>
  )
}

export default Logout