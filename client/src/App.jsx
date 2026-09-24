import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import AppLayout from "./components/AppLayout";
import ProtectedRoute, { GuestRoute } from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import NotFound from "./pages/NotFound";
import StudentDashboard from "./pages/StudentDashboard";
import Overview from "./pages/admin/Overview";
import Exams from "./pages/admin/Exams";
import Rooms from "./pages/admin/Rooms";
import Students from "./pages/admin/Students";
import { homeFor, useAuth } from "./context/AuthContext";

function Home() {
  const { user } = useAuth();
  return <Navigate to={user ? homeFor(user) : "/login"} replace />;
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />

        <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
        <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />

        <Route
          path="/admin"
          element={
            <ProtectedRoute role="admin">
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Overview />} />
          <Route path="exams" element={<Exams />} />
          <Route path="rooms" element={<Rooms />} />
          <Route path="students" element={<Students />} />
        </Route>

        <Route
          path="/student"
          element={
            <ProtectedRoute role="student">
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<StudentDashboard />} />
        </Route>

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
