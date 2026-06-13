import { useSelector } from "react-redux";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

const AppShell = ({ children }) => {
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      <Navbar />
      {user ? (
        <div className="app-shell">
          <Sidebar role={user.role} />
          <main className="app-content">{children}</main>
        </div>
      ) : (
        children
      )}
    </>
  );
};

export default AppShell;
