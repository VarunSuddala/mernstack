import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Route, Routes } from "react-router-dom";
import axiosInstance from "./api/axiosInstance.js";
import AppShell from "./components/AppShell.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import { clearCredentials, setCredentials } from "./store/store.js";
import Assessments from "./pages/Assessments.jsx";
import Batches from "./pages/Batches.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Landing from "./pages/Landing.jsx";
import Leaderboard from "./pages/Leaderboard.jsx";
import Login from "./pages/Login.jsx";
import Profile from "./pages/Profile.jsx";
import Register from "./pages/Register.jsx";
import TPODashboard from "./pages/TPODashboard.jsx";
import Training from "./pages/Training.jsx";

const defaultRouteByRole = {
  admin: "/dashboard",
  tpo: "/tpo",
  trainer: "/dashboard",
  student: "/dashboard",
  recruiter: "/dashboard",
};

const App = () => {
  const dispatch = useDispatch();
  const { accessToken, user } = useSelector((state) => state.auth);

  useEffect(() => {
    const bootstrapUser = async () => {
      if (!accessToken || user) {
        return;
      }

      try {
        const { data } = await axiosInstance.get("/auth/me");
        dispatch(setCredentials({ user: data.user, accessToken }));
      } catch (_error) {
        localStorage.removeItem("tb_refresh_token");
        dispatch(clearCredentials());
      }
    };

    bootstrapUser();
  }, [accessToken, dispatch, user]);

  return (
    <AppShell>
      <Routes>
        <Route
          path="/"
          element={
            accessToken && user ? (
              <Navigate to={defaultRouteByRole[user.role] || "/dashboard"} replace />
            ) : (
              <Landing />
            )
          }
        />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/batches"
          element={
            <ProtectedRoute allowedRoles={["admin", "tpo", "trainer", "student"]}>
              <Batches />
            </ProtectedRoute>
          }
        />
        <Route
          path="/training"
          element={
            <ProtectedRoute allowedRoles={["admin", "trainer", "student", "tpo"]}>
              <Training />
            </ProtectedRoute>
          }
        />
        <Route
          path="/assessments"
          element={
            <ProtectedRoute allowedRoles={["admin", "tpo", "trainer", "student", "recruiter"]}>
              <Assessments />
            </ProtectedRoute>
          }
        />
        <Route
          path="/leaderboard"
          element={
            <ProtectedRoute allowedRoles={["admin", "tpo", "trainer", "student", "recruiter"]}>
              <Leaderboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/profile"
          element={
            <ProtectedRoute allowedRoles={["student"]}>
              <Profile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/tpo"
          element={
            <ProtectedRoute allowedRoles={["tpo", "admin"]}>
              <TPODashboard />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to={user ? defaultRouteByRole[user.role] || "/dashboard" : "/"} replace />} />
      </Routes>
    </AppShell>
  );
};

export default App;
