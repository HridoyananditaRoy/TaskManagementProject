import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Register from "./Register";
import Login from "./Login";
import Tasks from "./Tasks";
import Statistics from "./Statistics";
import ProtectedRoute from "./ProtectedRoute";
import DashBoard from "./DashBoard.jsx";
import AdminDashboard from "./AdminDashboard.jsx";

function App() {
 return (
    // If we want to keep sidebar same but main content , tasks chnages
    //use outlet

    <Router>
      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/login" element={<Login />} />
        {/* <Route path="/tasks" element={<Tasks />} /> */}

     <Route element={<ProtectedRoute allowedRoles={["admin", "user"]} />}>
  <Route path="/dashboard" element={<DashBoard />}>
    <Route index element={<Statistics />} />
    <Route path="tasks" element={<Tasks />} />
  </Route>
</Route>

<Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
  <Route path="/admin/view" element={<AdminDashboard />} />
  <Route path="/admin" element={<AdminDashboard />} />
</Route>

      </Routes>
    </Router>
  );
}

export default App;
