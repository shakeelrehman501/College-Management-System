import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { ToastContainer } from "react-toastify";
import Home from "@/pages/Home";
import Register from "@/pages/auth/Register";
import Login from "@/pages/auth/Login";
import EmailVerify from "@/pages/auth/EmailVerify";
import ResetPassword from "@/pages/auth/ResetPassword";

import SAdminDashboard from "@/pages/SAdmin/SAdminDashboard.jsx";
import LoginSAdmin from "@/pages/SAdmin/ui/LoginSAdmin.jsx";
import SAdmins from "@/pages/SAdmin/ui/SAdmins.jsx";

const App = () => {
  return (
    <>
      <Router>
        <div>
          <ToastContainer />
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/register" element={<Register />} />
            <Route path="/admin" element={<Login role={"admin"} />} />
            <Route path="/student" element={<Login role={"student"} />} />
            <Route path="/teacher" element={<Login role={"teacher"} />} />
            <Route path="/email-verify" element={<EmailVerify />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            
            {/* SUPER ADMIN ROUTES  */}
            <Route path="/superAdmin" element={<LoginSAdmin />} />
            <Route path="/superAdmin/dashboard" element={<SAdminDashboard />} />
            <Route
              path="/superAdmin/dashboard/pending-approvals"
              element={<SAdminDashboard />}
            />
            <Route path="/superAdmin/dashboard/admins" element={<SAdmins />} />
            {/* TEACHER RELATED  */}
            {" "}
            optional
          </Routes>
        </div>
      </Router>
    </>
  );
};

export default App;
