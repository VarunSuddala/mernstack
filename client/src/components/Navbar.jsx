import { useDispatch, useSelector } from "react-redux";
import { Link } from "react-router-dom";
import axiosInstance from "../api/axiosInstance.js";
import { clearCredentials } from "../store/store.js";

const Navbar = () => {
  const dispatch = useDispatch();
  const { accessToken, user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    try {
      const refreshToken = localStorage.getItem("tb_refresh_token");
      await axiosInstance.post("/auth/logout", { refreshToken });
    } catch (_error) {
      // Local sign-out still needs to clear stale client state.
    } finally {
      localStorage.removeItem("tb_refresh_token");
      dispatch(clearCredentials());
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-brand-block">
        <Link className="brand" to={accessToken ? (user?.role === "tpo" ? "/tpo" : "/dashboard") : "/"}>
          TalentBridge
        </Link>
        <span className="brand-subtitle">Campus placement readiness platform</span>
      </div>
      <nav>
        {accessToken && user ? (
          <>
            <span className="nav-user">{user.name}</span>
            <span className="nav-pill">{user.role}</span>
            <button className="nav-button" onClick={handleLogout} type="button">
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </nav>
    </header>
  );
};

export default Navbar;
