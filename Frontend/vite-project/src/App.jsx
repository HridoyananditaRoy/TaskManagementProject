import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./Register";
import Login from "./Login";
import Tasks from "./Tasks";
import Statistics from "./Statistics";
import ProtectedRoute from "./ProtectedRoute";
import DashBoard from "./DashBoard.jsx";
import Projects from "./Projects.jsx";
import AdminDashboard from "./AdminDashboard.jsx";
import AdminTasks from "./AdminTasks.jsx";
import { ThemeProvider } from "./ThemeContext.jsx";
import { useState, useEffect } from "react";
import ProjectDetails from "./ProjectDetails"
import ManageUsers from './ManageUsers.jsx'
import Settings from "./Settings.jsx";
import ApprovalForm from "./ApprovalForm.jsx";
import AdminApproval from "./AdminApproval.jsx";
import ForgetPassword from "./ForgetPassword.jsx";
import GetNotifications from "./GetNotifications.jsx";
import ResetPassword from "./ResetPassword.jsx";

function App() {

  const [darkMode, setDarkMode] = useState(false);

  const toggleTheme = () => {
    setDarkMode(prev => !prev);
  };

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [darkMode]);
 return (
    // If we want to keep sidebar same but main content , tasks chnages
    //use outlet

    <ThemeProvider>
<Router>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/forget-password" element={<ForgetPassword />} />
        <Route path="/notifications" element={<GetNotifications />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        {/* <Route path="/tasks" element={<Tasks />} /> */}

     <Route element={<ProtectedRoute allowedRoles={["admin", "user"]} />}>
  <Route path="/dashboard" element={<DashBoard />}>
    <Route index element={<Statistics />} />
    <Route path="tasks" element={<Tasks />} />
    <Route path="projects" element={<Projects />} />
    <Route path="projects/:project_id" element={<ProjectDetails />} />
    <Route path="settings" element={<Settings />} />
    <Route path="approval" element={<ApprovalForm />} />
    <Route path="notifications" element={<GetNotifications />} />
  </Route>
</Route>

<Route element={<ProtectedRoute allowedRoles={["user"]} allowUnapproved={true} />}>
  <Route path="/dashboard/approval" element={<ApprovalForm />} />
</Route>

<Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
  <Route path="/admin" element={<AdminDashboard />}>
  <Route index element={<Statistics />} />
    <Route path="tasks" element={<AdminTasks />} />
    <Route path="projects" element={<Projects />} />
    <Route path="projects/:project_id" element={<ProjectDetails />} />
    <Route path="view" element={<ManageUsers />} />
    <Route path="approvals" element={<AdminApproval />} />
  </Route>
</Route>

      </Routes>
    </Router>

    </ThemeProvider>
  );
}

export default App;
